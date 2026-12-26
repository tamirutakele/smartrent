# SmartRent

The Laravel application is in [`laravel-app`](./laravel-app). It uses Laravel,
Inertia, and React. The old standalone PHP application has been replaced.

## Run the Laravel application

Requirements: PHP 8.4.1 or later, Composer, Node.js/npm, and the existing
SmartRent MySQL database.

From the repository root, use the launcher:

```powershell
.\start-laravel.ps1
```

It selects the compatible PHP executable, builds the frontend, and starts the
Laravel server. Open `http://127.0.0.1:8000`. If the server is already running,
the launcher reports that instead of starting a duplicate.

To run Laravel commands manually:

```powershell
cd laravel-app
composer install
npm install
npm run build
php artisan serve
```

The Laravel app expects `.env` to point to a SmartRent MySQL database. Keep the
MySQL service running and use the PHP 8.4.1+ executable for Artisan, Composer,
and frontend builds. The migrations create the SmartRent tables for a new
database; an existing database can continue using its `userss`, `properties`,
`property_images`, `bookings`, and `payments` tables. Back up existing data
before any schema work.

## Laravel features

- Public rental search and property details
- Tenant registration, login, bookings, profile, and payment history
- Admin property, photo, user, booking, and payment management
- Admin rental/payment reports

New public registrations are always tenants. Admin access is granted only to
accounts already assigned the `admin` role.
