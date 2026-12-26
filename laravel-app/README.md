# SmartRent Laravel

SmartRent is a Laravel application with React and Inertia pages. It supports a
new database through Laravel migrations and can use existing SmartRent tables.

## Requirements

- PHP 8.4.1 or newer on the command line
- Composer
- Node.js and npm
- MySQL with the SmartRent database configured in `.env`

Use the same PHP version for `artisan`, Composer, and `npm run build`. The
Wayfinder Vite plugin runs Artisan during builds.

## Run locally

From this directory:

```powershell
composer install
npm install
npm run build
php artisan serve
```

Configure `.env` to use your SmartRent MySQL database. For an empty database,
run `php artisan migrate` to create the account, property, booking, and payment
tables. Existing SmartRent databases already contain these tables; back them
up before any schema changes and never use `migrate:fresh` on data you need.

## Laravel routes

- `/` — SmartRent landing page
- `/properties` — search rental listings and view details
- `/login` — sign in with an existing tenant or admin account
- `/register` — create a tenant account
- `/tenant/dashboard` — tenant account page
- `/admin` — admin dashboard
- `POST /logout` — end the current session

Public registration always assigns the `tenant` role. Existing admin roles are
preserved when those users sign in. Tenant booking/payment pages and admin
property, photo, user, booking, payment, and reporting pages use Laravel routes.

## Checks

```powershell
php artisan test
npm run check
npm run types:check
npm run build
```
