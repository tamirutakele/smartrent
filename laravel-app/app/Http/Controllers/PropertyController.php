<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PropertyController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'location' => ['nullable', 'string', 'max:100'],
            'type' => ['nullable', 'string', 'max:60'],
            'min_price' => ['nullable', 'numeric', 'min:0'],
            'max_price' => ['nullable', 'numeric', 'min:0'],
            'rooms' => ['nullable', 'integer', 'min:1', 'max:30'],
        ]);

        $properties = DB::table('properties')
            ->when($filters['search'] ?? null, function ($query, $search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('location', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%")
                        ->orWhere('type', 'like', "%{$search}%");
                });
            })
            ->when($filters['location'] ?? null, fn ($query, $location) => $query->where('location', 'like', "%{$location}%"))
            ->when($filters['type'] ?? null, fn ($query, $type) => $query->where('type', $type))
            ->when($filters['min_price'] ?? null, fn ($query, $price) => $query->where('price', '>=', $price))
            ->when($filters['max_price'] ?? null, fn ($query, $price) => $query->where('price', '<=', $price))
            ->when($filters['rooms'] ?? null, fn ($query, $rooms) => $query->where('rooms', $rooms))
            ->orderByDesc('id')
            ->paginate(12)
            ->withQueryString();

        $properties->getCollection()->transform(function ($property): object {
            $property->image = DB::table('property_images')
                ->where('property_id', $property->id)
                ->orderByDesc('id')
                ->value('image_name');

            return $property;
        });

        return Inertia::render('properties/index', [
            'properties' => $properties,
            'filters' => $filters,
            'types' => DB::table('properties')
                ->whereNotNull('type')
                ->where('type', '<>', '')
                ->distinct()
                ->orderBy('type')
                ->pluck('type'),
        ]);
    }

    public function show(int $property): Response
    {
        $listing = DB::table('properties')->where('id', $property)->first();
        abort_unless($listing !== null, 404);

        $listing->images = DB::table('property_images')
            ->where('property_id', $property)
            ->orderByDesc('id')
            ->pluck('image_name');

        $listing->booked = DB::table('bookings')
            ->where('property_id', $property)
            ->where('status', 'Approved')
            ->exists();

        return Inertia::render('properties/show', [
            'property' => $listing,
        ]);
    }

    public function book(Request $request, int $property): RedirectResponse
    {
        $validated = $request->validate([
            'move_in_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
        ]);

        $bookingId = DB::transaction(function () use ($request, $property, $validated): int {
            $listing = DB::table('properties')->where('id', $property)->lockForUpdate()->first();
            abort_unless($listing !== null, 404);

            $alreadyBooked = DB::table('bookings')
                ->where('property_id', $property)
                ->where('status', 'Approved')
                ->exists();

            if ($alreadyBooked) {
                throw ValidationException::withMessages([
                    'property' => 'This property has already been booked.',
                ]);
            }

            return DB::table('bookings')->insertGetId([
                'user_id' => $request->user()->id,
                'property_id' => $listing->id,
                'property_name' => $listing->name,
                'location' => $listing->location,
                'rooms' => $listing->rooms,
                'price' => $listing->price,
                'move_in_date' => $validated['move_in_date'],
                'status' => 'Pending',
                'created_at' => now(),
            ]);
        });

        return redirect()
            ->route('tenant.bookings')
            ->with('status', "Booking request #{$bookingId} submitted for review.");
    }
}
