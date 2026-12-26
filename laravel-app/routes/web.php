<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PropertyController;
use App\Http\Controllers\TenantController;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

Route::inertia('/', 'welcome')->name('home');

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])
        ->middleware('throttle:6,1')
        ->name('login.store');

    Route::get('/register', [AuthController::class, 'showRegistration'])
        ->name('register');
    Route::post('/register', [AuthController::class, 'register'])
        ->name('register.store');
});

Route::middleware('auth')->group(function () {
    Route::get('/dashboard', function () {
        return auth()->user()->role === 'admin'
            ? redirect()->route('admin.dashboard')
            : redirect()->route('tenant.dashboard');
    })->name('dashboard');

    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
});

Route::get('/properties', [PropertyController::class, 'index'])->name('properties.index');
Route::get('/properties/{property}', [PropertyController::class, 'show'])
    ->whereNumber('property')
    ->name('properties.show');

Route::get('/uploads/properties/{filename}', function (string $filename) {
    $safeName = basename($filename);
    $storedPath = Storage::disk('public')->path('properties/'.$safeName);
    $legacyPath = dirname(base_path()).DIRECTORY_SEPARATOR.'uploads'
        .DIRECTORY_SEPARATOR.'properties'.DIRECTORY_SEPARATOR.$safeName;
    $path = is_file($storedPath) ? $storedPath : $legacyPath;

    abort_unless(is_file($path), 404);

    return response()->file($path);
})->where('filename', '[^/]+')->name('property-images.show');

Route::middleware(['auth', 'role:tenant'])->prefix('tenant')->name('tenant.')->group(function () {
    Route::get('/dashboard', [TenantController::class, 'dashboard'])->name('dashboard');
    Route::get('/profile', [TenantController::class, 'profile'])->name('profile');
    Route::get('/bookings', [TenantController::class, 'bookings'])->name('bookings');
    Route::post('/properties/{property}/book', [PropertyController::class, 'book'])
        ->whereNumber('property')
        ->name('properties.book');
    Route::get('/payments', [TenantController::class, 'payments'])->name('payments');
    Route::post('/payments', [TenantController::class, 'submitPayment'])->name('payments.store');
    Route::get('/payment-history', [TenantController::class, 'paymentHistory'])->name('payment-history');
});

Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
    Route::get('/properties', [AdminController::class, 'properties'])->name('properties');
    Route::post('/properties', [AdminController::class, 'storeProperty'])->name('properties.store');
    Route::delete('/properties/{property}', [AdminController::class, 'deleteProperty'])
        ->whereNumber('property')
        ->name('properties.delete');
    Route::get('/property-images', [AdminController::class, 'images'])->name('images');
    Route::post('/property-images', [AdminController::class, 'storeImages'])->name('images.store');
    Route::delete('/property-images/{image}', [AdminController::class, 'deleteImage'])
        ->whereNumber('image')
        ->name('images.delete');
    Route::get('/users', [AdminController::class, 'users'])->name('users');
    Route::put('/users/{user}', [AdminController::class, 'updateUser'])
        ->whereNumber('user')
        ->name('users.update');
    Route::delete('/users/{user}', [AdminController::class, 'deleteUser'])
        ->whereNumber('user')
        ->name('users.delete');
    Route::get('/bookings', [AdminController::class, 'bookings'])->name('bookings');
    Route::patch('/bookings/{booking}', [AdminController::class, 'updateBooking'])
        ->whereNumber('booking')
        ->name('bookings.update');
    Route::get('/payments', [AdminController::class, 'payments'])->name('payments');
    Route::patch('/payments/{payment}', [AdminController::class, 'updatePayment'])
        ->whereNumber('payment')
        ->name('payments.update');
    Route::get('/reports', [AdminController::class, 'reports'])->name('reports');
});
