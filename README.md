# Mapsiscan

Mapsiscan is a QR-code based attendance and check-in system built with Laravel and React (Inertia).

## Tech Stack

- **Backend:** Laravel 12 (PHP 8.2+)
- **Frontend:** React + Inertia.js + TypeScript
- **Auth:** Laravel Fortify
- **QR Code:** chillerlan/php-qrcode, endroid/qr-code
- **PDF Export:** barryvdh/laravel-dompdf

## Features

- QR code generation for attendance/check-in
- QR code scanning to record check-ins
- User authentication (login, register, password reset)
- Attendance history and reports
- Export attendance data to PDF

## Requirements

- PHP 8.2+
- Composer
- Node.js & npm
- SQLite (or another Laravel-supported database)

## Installation

1. Clone the repository
   ```bash
   git clone https://github.com/FallenTeen/mapsiscan.git
   cd mapsiscan
   ```

2. Install dependencies and set up the app
   ```bash
   composer run setup
   ```
   This installs PHP and npm dependencies, creates your `.env` file, generates the app key, runs migrations, and builds frontend assets.

3. Start the development server
   ```bash
   composer run dev
   ```
   This runs the Laravel server, queue listener, and Vite dev server together.

4. Open the app at [http://localhost:8000](http://localhost:8000)

## Running Tests

```bash
composer run test
```

## License

MIT
