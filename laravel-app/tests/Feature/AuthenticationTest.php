<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_creates_a_tenant_with_a_hashed_password(): void
    {
        $response = $this->post(route('register.store'), [
            'name' => 'Tenant Example',
            'email' => 'tenant@example.com',
            'phone' => '555-0100',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
            'role' => 'admin',
        ]);

        $response->assertRedirect(route('login'));
        $this->assertDatabaseHas('userss', [
            'email' => 'tenant@example.com',
            'role' => 'tenant',
        ]);

        $user = User::where('email', 'tenant@example.com')->firstOrFail();
        $this->assertTrue(Hash::check('secret123', $user->password));
    }

    public function test_login_authenticates_existing_users_and_logout_clears_the_session(): void
    {
        $user = User::create([
            'name' => 'Existing Tenant',
            'email' => 'existing@example.com',
            'phone' => '555-0101',
            'password' => 'secret123',
            'role' => 'tenant',
        ]);

        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'secret123',
        ])->assertRedirect(route('dashboard'));

        $this->assertAuthenticatedAs($user);

        $this->post(route('logout'))
            ->assertRedirect(route('home'));

        $this->assertGuest();
    }

    public function test_public_property_search_filters_the_existing_rental_data(): void
    {
        DB::table('properties')->insert([
            'name' => 'Blue House',
            'location' => 'Bahir Dar',
            'rooms' => 3,
            'price' => 8500,
            'type' => 'House',
        ]);
        DB::table('properties')->insert([
            'name' => 'City Apartment',
            'location' => 'Addis Ababa',
            'rooms' => 2,
            'price' => 12000,
            'type' => 'Apartment',
        ]);

        $this->get('/properties?location=Bahir')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('properties/index')
                ->has('properties.data', 1)
                ->where('properties.data.0.name', 'Blue House'));
    }

    public function test_tenant_booking_is_saved_as_pending_with_database_property_details(): void
    {
        $tenant = User::create([
            'name' => 'Tenant Example',
            'email' => 'tenant@example.com',
            'phone' => '555-0100',
            'password' => 'secret123',
            'role' => 'tenant',
        ]);
        $propertyId = DB::table('properties')->insertGetId([
            'name' => 'Garden Home',
            'location' => 'Bahir Dar',
            'rooms' => 2,
            'price' => 9000,
            'type' => 'House',
        ]);

        $this->actingAs($tenant)
            ->post("/tenant/properties/{$propertyId}/book", [
                'move_in_date' => now()->addDay()->toDateString(),
            ])
            ->assertRedirect(route('tenant.bookings'));

        $this->assertDatabaseHas('bookings', [
            'user_id' => $tenant->id,
            'property_id' => $propertyId,
            'property_name' => 'Garden Home',
            'price' => 9000,
            'status' => 'Pending',
        ]);
    }

    public function test_payment_uses_booking_price_and_blocks_duplicate_pending_payments(): void
    {
        $tenant = User::create([
            'name' => 'Tenant Example',
            'email' => 'tenant@example.com',
            'phone' => '555-0100',
            'password' => 'secret123',
            'role' => 'tenant',
        ]);
        $bookingId = DB::table('bookings')->insertGetId([
            'user_id' => $tenant->id,
            'property_name' => 'Garden Home',
            'location' => 'Bahir Dar',
            'rooms' => '2',
            'price' => 9000,
            'move_in_date' => now()->addDay()->toDateString(),
            'status' => 'Approved',
        ]);

        $response = $this->actingAs($tenant)->post('/tenant/payments', [
            'booking_id' => $bookingId,
            'payment_method' => 'Bank',
            'transaction_reference' => 'TX-100',
            'amount' => 1,
        ]);

        $response->assertRedirect(route('tenant.payments'));
        $this->assertDatabaseHas('payments', [
            'booking_id' => $bookingId,
            'user_id' => $tenant->id,
            'amount' => 9000,
            'status' => 'Pending',
        ]);

        $this->actingAs($tenant)
            ->from('/tenant/payments')
            ->post('/tenant/payments', [
                'booking_id' => $bookingId,
                'payment_method' => 'Bank',
            ])
            ->assertSessionHasErrors('booking_id');
    }

    public function test_tenant_cannot_open_admin_pages(): void
    {
        $tenant = User::create([
            'name' => 'Tenant Example',
            'email' => 'tenant@example.com',
            'phone' => '555-0100',
            'password' => 'secret123',
            'role' => 'tenant',
        ]);

        $this->actingAs($tenant)->get('/admin')->assertForbidden();
    }

    public function test_tenant_and_admin_screens_render_for_their_roles(): void
    {
        $tenant = User::create([
            'name' => 'Tenant Example',
            'email' => 'tenant@example.com',
            'phone' => '555-0100',
            'password' => 'secret123',
            'role' => 'tenant',
        ]);
        $admin = User::create([
            'name' => 'Admin Example',
            'email' => 'admin@example.com',
            'phone' => '555-0101',
            'password' => 'secret123',
            'role' => 'admin',
        ]);

        foreach ([
            '/tenant/dashboard',
            '/tenant/profile',
            '/tenant/bookings',
            '/tenant/payments',
            '/tenant/payment-history',
        ] as $url) {
            $this->actingAs($tenant)
                ->get($url)
                ->assertOk()
                ->assertInertia(fn ($page) => $page->component('tenant/page'));
        }

        foreach ([
            '/admin/properties',
            '/admin/property-images',
            '/admin/users',
            '/admin/bookings',
            '/admin/payments',
            '/admin/reports',
        ] as $url) {
            $this->actingAs($admin)
                ->get($url)
                ->assertOk()
                ->assertInertia(fn ($page) => $page->component('admin/manage'));
        }

        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('admin/dashboard'));
    }

    public function test_admin_approval_prevents_multiple_approved_bookings_and_reviews_payments(): void
    {
        $admin = User::create([
            'name' => 'Admin Example',
            'email' => 'admin@example.com',
            'phone' => '555-0101',
            'password' => 'secret123',
            'role' => 'admin',
        ]);
        $tenant = User::create([
            'name' => 'Tenant Example',
            'email' => 'tenant@example.com',
            'phone' => '555-0100',
            'password' => 'secret123',
            'role' => 'tenant',
        ]);
        $propertyId = DB::table('properties')->insertGetId([
            'name' => 'Garden Home',
            'location' => 'Bahir Dar',
            'rooms' => 2,
            'price' => 9000,
            'type' => 'House',
        ]);
        $bookingData = [
            'user_id' => $tenant->id,
            'property_name' => 'Garden Home',
            'location' => 'Bahir Dar',
            'rooms' => '2',
            'price' => 9000,
            'move_in_date' => now()->addDay()->toDateString(),
            'status' => 'Pending',
            'property_id' => $propertyId,
        ];
        $firstBooking = DB::table('bookings')->insertGetId($bookingData);
        $secondBooking = DB::table('bookings')->insertGetId($bookingData);

        $this->actingAs($admin)
            ->patch("/admin/bookings/{$firstBooking}", ['status' => 'Approved'])
            ->assertRedirect();
        $this->assertDatabaseHas('bookings', [
            'id' => $firstBooking,
            'status' => 'Approved',
        ]);

        $this->actingAs($admin)
            ->from('/admin/bookings')
            ->patch("/admin/bookings/{$secondBooking}", ['status' => 'Approved'])
            ->assertSessionHasErrors('booking');
        $this->assertDatabaseHas('bookings', [
            'id' => $secondBooking,
            'status' => 'Pending',
        ]);

        $paymentId = DB::table('payments')->insertGetId([
            'user_id' => $tenant->id,
            'booking_id' => $firstBooking,
            'amount' => 9000,
            'payment_method' => 'Bank',
            'transaction_reference' => 'TX-101',
            'status' => 'Pending',
        ]);

        $this->actingAs($admin)
            ->patch("/admin/payments/{$paymentId}", [
                'status' => 'Approved',
                'admin_note' => 'Verified',
            ])
            ->assertRedirect();
        $this->assertDatabaseHas('payments', [
            'id' => $paymentId,
            'status' => 'Approved',
            'admin_note' => 'Verified',
        ]);
    }
}
