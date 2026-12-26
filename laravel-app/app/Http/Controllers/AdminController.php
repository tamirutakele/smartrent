<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function dashboard(): Response
    {
        return Inertia::render('admin/dashboard', [
            'stats' => [
                'properties' => DB::table('properties')->count(),
                'bookings' => DB::table('bookings')->count(),
                'tenants' => DB::table('userss')->where('role', 'tenant')->count(),
                'approvedIncome' => DB::table('payments')->where('status', 'Approved')->sum('amount'),
                'pendingPayments' => DB::table('payments')->where('status', 'Pending')->count(),
            ],
        ]);
    }

    public function properties(): Response
    {
        return Inertia::render('admin/manage', [
            'section' => 'properties',
            'rows' => DB::table('properties')->orderByDesc('id')->get(),
            'status' => session('status'),
        ]);
    }

    public function storeProperty(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'location' => ['required', 'string', 'max:255'],
            'rooms' => ['required', 'integer', 'min:1', 'max:30'],
            'price' => ['required', 'numeric', 'gt:0'],
            'type' => ['required', 'string', 'max:80'],
            'description' => ['nullable', 'string', 'max:10000'],
        ]);

        DB::table('properties')->insert([
            ...$validated,
            'created_at' => now(),
        ]);

        return back()->with('status', 'Property added.');
    }

    public function deleteProperty(int $property): RedirectResponse
    {
        $images = DB::transaction(function () use ($property) {
            $listing = DB::table('properties')->where('id', $property)->lockForUpdate()->first();
            abort_unless($listing !== null, 404);

            if (DB::table('bookings')->where('property_id', $property)->exists()) {
                throw ValidationException::withMessages([
                    'property' => 'This property has booking history and cannot be deleted.',
                ]);
            }

            $images = DB::table('property_images')
                ->where('property_id', $property)
                ->pluck('image_name');

            DB::table('property_images')->where('property_id', $property)->delete();
            DB::table('properties')->where('id', $property)->delete();

            return $images;
        });

        foreach ($images as $image) {
            $this->deleteImageFile($image);
        }

        return back()->with('status', 'Property deleted.');
    }

    public function images(): Response
    {
        return Inertia::render('admin/manage', [
            'section' => 'images',
            'properties' => DB::table('properties')->orderBy('name')->get(['id', 'name', 'location']),
            'rows' => DB::table('property_images as i')
                ->join('properties as p', 'p.id', '=', 'i.property_id')
                ->orderByDesc('i.id')
                ->get(['i.id', 'i.property_id', 'i.image_name', 'p.name as property_name']),
            'status' => session('status'),
        ]);
    }

    public function storeImages(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'property_id' => ['required', 'integer', Rule::exists('properties', 'id')],
            'images' => ['required', 'array', 'min:1', 'max:10'],
            'images.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        foreach ($request->file('images') as $image) {
            $filename = Str::uuid().'.'.$image->extension();
            $storedPath = Storage::disk('public')->putFileAs('properties', $image, $filename);

            if ($storedPath === false) {
                throw new \RuntimeException('The property photo could not be stored.');
            }

            DB::table('property_images')->insert([
                'property_id' => $validated['property_id'],
                'image_name' => $filename,
                'created_at' => now(),
            ]);
        }

        return back()->with('status', 'Property photos uploaded.');
    }

    public function deleteImage(int $image): RedirectResponse
    {
        $record = DB::table('property_images')->where('id', $image)->first();
        abort_unless($record !== null, 404);

        DB::table('property_images')->where('id', $image)->delete();
        $this->deleteImageFile($record->image_name);

        return back()->with('status', 'Photo removed.');
    }

    public function users(): Response
    {
        return Inertia::render('admin/manage', [
            'section' => 'users',
            'rows' => DB::table('userss')
                ->orderByDesc('id')
                ->get(['id', 'name', 'email', 'phone', 'role']),
            'status' => session('status'),
        ]);
    }

    public function updateUser(Request $request, int $user): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('userss', 'email')->ignore($user)],
            'phone' => ['required', 'string', 'max:30'],
            'role' => ['required', Rule::in(['admin', 'tenant'])],
        ]);

        $existing = DB::table('userss')->where('id', $user)->first();
        abort_unless($existing !== null, 404);

        if ($request->user()->id === $user && $validated['role'] !== 'admin') {
            return back()->withErrors(['role' => 'You cannot remove your own admin role.']);
        }

        if ($existing->role === 'admin'
            && $validated['role'] !== 'admin'
            && DB::table('userss')->where('role', 'admin')->count() <= 1) {
            return back()->withErrors(['role' => 'The last admin account cannot be demoted.']);
        }

        DB::table('userss')->where('id', $user)->update($validated);

        return back()->with('status', 'User updated.');
    }

    public function deleteUser(Request $request, int $user): RedirectResponse
    {
        $existing = DB::table('userss')->where('id', $user)->first();
        abort_unless($existing !== null, 404);

        if ($request->user()->id === $user) {
            return back()->withErrors(['user' => 'You cannot delete your own account.']);
        }

        if ($existing->role === 'admin'
            && DB::table('userss')->where('role', 'admin')->count() <= 1) {
            return back()->withErrors(['user' => 'The last admin account cannot be deleted.']);
        }

        if (DB::table('bookings')->where('user_id', $user)->exists()
            || DB::table('payments')->where('user_id', $user)->exists()) {
            return back()->withErrors(['user' => 'This user has rental history and cannot be deleted.']);
        }

        DB::table('userss')->where('id', $user)->delete();

        return back()->with('status', 'User deleted.');
    }

    public function bookings(): Response
    {
        return Inertia::render('admin/manage', [
            'section' => 'bookings',
            'rows' => DB::table('bookings as b')
                ->leftJoin('userss as u', 'u.id', '=', 'b.user_id')
                ->orderByDesc('b.id')
                ->get([
                    'b.id',
                    'b.property_name',
                    'b.location',
                    'b.rooms',
                    'b.price',
                    'b.move_in_date',
                    'b.status',
                    'b.created_at',
                    'u.name as tenant_name',
                    'u.email as tenant_email',
                ]),
            'status' => session('status'),
        ]);
    }

    public function updateBooking(Request $request, int $booking): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['Approved', 'Rejected'])],
        ]);

        DB::transaction(function () use ($booking, $validated): void {
            $record = DB::table('bookings')->where('id', $booking)->lockForUpdate()->first();
            abort_unless($record !== null, 404);

            if ($validated['status'] === 'Approved' && $record->property_id) {
                DB::table('properties')
                    ->where('id', $record->property_id)
                    ->lockForUpdate()
                    ->first();

                $alreadyApproved = DB::table('bookings')
                    ->where('property_id', $record->property_id)
                    ->where('status', 'Approved')
                    ->where('id', '<>', $booking)
                    ->exists();

                if ($alreadyApproved) {
                    throw ValidationException::withMessages([
                        'booking' => 'Another booking for this property is already approved.',
                    ]);
                }
            }

            DB::table('bookings')->where('id', $booking)->update($validated);
        });

        return back()->with('status', "Booking #{$booking} updated.");
    }

    public function payments(): Response
    {
        return Inertia::render('admin/manage', [
            'section' => 'payments',
            'rows' => DB::table('payments as p')
                ->leftJoin('bookings as b', 'b.id', '=', 'p.booking_id')
                ->leftJoin('userss as u', 'u.id', '=', 'p.user_id')
                ->orderByDesc('p.id')
                ->get([
                    'p.id',
                    'p.amount',
                    'p.payment_method',
                    'p.transaction_reference',
                    'p.status',
                    'p.admin_note',
                    'p.created_at',
                    'b.property_name',
                    'b.location',
                    'u.name as tenant_name',
                    'u.email as tenant_email',
                ]),
            'status' => session('status'),
        ]);
    }

    public function updatePayment(Request $request, int $payment): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['Approved', 'Rejected'])],
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $updated = DB::table('payments')
            ->where('id', $payment)
            ->where('status', 'Pending')
            ->update([
                'status' => $validated['status'],
                'admin_note' => $validated['admin_note'] ?? null,
                'updated_at' => now(),
            ]);

        if ($updated !== 1) {
            return back()->withErrors([
                'payment' => 'Payment not found or already reviewed.',
            ]);
        }

        return back()->with('status', "Payment #{$payment} reviewed.");
    }

    public function reports(): Response
    {
        return Inertia::render('admin/manage', [
            'section' => 'reports',
            'stats' => [
                'properties' => DB::table('properties')->count(),
                'bookings' => DB::table('bookings')->count(),
                'approvedBookings' => DB::table('bookings')->where('status', 'Approved')->count(),
                'tenants' => DB::table('userss')->where('role', 'tenant')->count(),
                'approvedIncome' => DB::table('payments')->where('status', 'Approved')->sum('amount'),
                'pendingPayments' => DB::table('payments')->where('status', 'Pending')->count(),
            ],
            'rows' => DB::table('payments as p')
                ->leftJoin('bookings as b', 'b.id', '=', 'p.booking_id')
                ->leftJoin('userss as u', 'u.id', '=', 'p.user_id')
                ->orderByDesc('p.id')
                ->limit(10)
                ->get(['p.id', 'p.amount', 'p.status', 'p.created_at', 'b.property_name', 'u.name as tenant_name']),
        ]);
    }

    private function deleteImageFile(string $filename): void
    {
        $safeName = basename($filename);
        Storage::disk('public')->delete('properties/'.$safeName);

        $legacyPath = dirname(base_path()).DIRECTORY_SEPARATOR.'uploads'
            .DIRECTORY_SEPARATOR.'properties'.DIRECTORY_SEPARATOR.$safeName;

        if (is_file($legacyPath)) {
            unlink($legacyPath);
        }
    }
}
