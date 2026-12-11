# SmartRent — House Rental and Property Management System

SmartRent is a web-based house rental and property management project. The repository contains PHP pages and web assets for the rental platform.

## Overview
The project is intended to support rental-related workflows for tenants and property management. The current repository includes PHP authentication pages and separate admin and tenant areas.

## Technologies and tools
- PHP — server-side application logic
- HTML — page structure
- CSS and static assets — presentation
- MySQL/MariaDB — database layer (configure to match the project SQL schema)
- Apache / XAMPP — local development environment

## Main repository areas
- `index.html` — public entry page
- `login.php` — login page/logic
- `register.php` — registration page/logic
- `logout.php` — logout endpoint
- `admin/` — administration-related pages
- `tenant/` — tenant-related pages
- `assets/` — web assets
- `uploads/` — uploaded files directory

## Requirements
- PHP 8.x (the project has previously been developed with PHP 8.0)
- Apache web server
- MySQL or MariaDB
- XAMPP or an equivalent PHP development stack

## Run locally with XAMPP
1. Install and start Apache and MySQL from the XAMPP Control Panel.
2. Clone or copy this repository into the XAMPP `htdocs` directory, for example:
   ```text
   C:\xampp\htdocs\SmartRent
   ```
3. Create the database using the SQL schema supplied with the project. If no SQL file is present, obtain the correct schema before proceeding.
4. Check the database connection settings in the PHP configuration files and set the local database host, database name, username, and password.
5. Open the application in a browser:
   ```text
   http://localhost/SmartRent/
   ```

## Important security notes
- Do not commit real database passwords, API keys, or private credentials.
- Validate and safely handle user input on the server.
- Restrict access to uploaded files and administrative pages.
- Back up the database before making schema changes.

## Database
The project has been associated with a database named `smartrent` and a user table named `userss` in the development setup. Confirm the actual schema and connection configuration in the source before importing or changing database tables.

## Author
**Tamiru Takele**

- GitHub: https://github.com/tamirutakele

---
This document describes the repository structure and a local PHP/XAMPP workflow. Exact business rules and all implemented features should be verified against the application source.
