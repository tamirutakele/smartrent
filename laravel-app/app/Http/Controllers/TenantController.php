<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class TenantController extends Controller
{
    public function dashboard(Request $request): Response
    {
        $userId = $request->user()->id;

        return Inertia::render('tenant/page', [
            'section' => 'dashboard',
            'user' => $request->user()->only(['name', 'email', 'phone', 'role']),
            'bookingCount' => DB::table('bookings')->where('user_id', $userId)->count(),
            'paymentCount' => DB::table('payments')->where('user_id', $userId)->count(),
        ]);
    }

    public function profile(Request $request): Response
    {
        return Inertia::render('tenant/page', [
            'section' => 'profile',
            'user' => $request->user()->only(['name', 'email', 'phone', 'role']),
        ]);
    }

    public function bookings(Request $request): Response
    {
        return Inertia::render('tenant/page', [
            'section' => 'bookings',
            'title' => 'My bookings',
            'bookings' => DB::table('bookings')
                ->where('user_id', $request->user()->id)
                ->orderByDesc('id')
                ->get(),
            'status' => session('status'),
        ]);
    }

    public function payments(Request $request): Response
    {
        return Inertia::render('tenant/page', [
            'section' => 'payments',
            'title' => 'Payments',
            'paymentBookings' => DB::table('bookings')
                ->where('user_id', $request->user()->id)
                ->orderByDesc('id')
                ->get(['id', 'property_name', 'location', 'price', 'status']),
            'status' => session('status'),
        ]);
    }

    public function submitPayment(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'booking_id' => ['required', 'integer', 'min:1'],
            'payment_method' => ['required', 'in:Telebirr,Chapa,Bank'],
            'transaction_reference' => ['nullable', 'string', 'max:255'],
        ]);

        DB::transaction(function () use ($request, $validated): void {
            $booking = DB::table('bookings')
                ->where('id', $validated['booking_id'])
                ->where('user_id', $request->user()->id)
                ->lockForUpdate()
                ->first();

            abort_unless($booking !== null, 404);

            $duplicate = DB::table('payments')
                ->where('booking_id', $booking->id)
                ->where('user_id', $request->user()->id)
                ->whereIn('status', ['Pending', 'Approved'])
                ->exists();

            if ($duplicate) {
                throw ValidationException::withMessages([
                    'booking_id' => 'A pending or approved payment already exists for this booking.',
                ]);
            }

            DB::table('payments')->insert([
                'user_id' => $request->user()->id,
                'booking_id' => $booking->id,
                'amount' => $booking->price,
                'payment_method' => $validated['payment_method'],
                'transaction_reference' => $validated['transaction_reference'] ?? '',
                'status' => 'Pending',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });

        return redirect()
            ->route('tenant.payments')
            ->with('status', 'Payment submitted successfully. It is waiting for admin approval.');
    }

    public function paymentHistory(Request $request): Response
    {
        return Inertia::render('tenant/page', [
            'section' => 'payment-history',
            'title' => 'Payment history',
            'payments' => DB::table('payments as p')
                ->leftJoin('bookings as b', 'p.booking_id', '=', 'b.id')
                ->where('p.user_id', $request->user()->id)
                ->orderByDesc('p.created_at')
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
                ]),
        ]);
    }
}
