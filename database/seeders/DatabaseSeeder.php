<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User utama (default admin)
        User::firstOrCreate(
            ['email' => 'admin@dindik.com'],
            [
                'name' => 'Admin Dindik',
                'password' => Hash::make('admin123'),
                'email_verified_at' => now(),
            ]
        );
        for ($i = 1; $i <= 10; $i++) {
            User::firstOrCreate(
                ['email' => "admin{$i}@dindik.com"],
                [
                    'name' => "Admin Dindik {$i}",
                    'password' => Hash::make('admindindikmapsi123'),
                    'email_verified_at' => now(),
                ]
            );
        }
    }
}
