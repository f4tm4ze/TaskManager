<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        Role::firstOrCreate(['name' => 'admin']);
        Role::firstOrCreate(['name' => 'employee']);

        $admin = User::firstOrCreate(
            ['email' => 'admin@taskmanager.test'],
            ['name' => 'Admin User', 'password' => bcrypt('password')]
        );
        $admin->assignRole('admin');

        $names = ['Alice Reyes', 'Ben Cruz', 'Carla Santos', 'Dave Lim'];
        foreach ($names as $name) {
            $email = strtolower(explode(' ', $name)[0]) . '@taskmanager.test';
            $u = User::firstOrCreate($email ? ['email' => $email] : [], [
                'name' => $name,
                'password' => bcrypt('password'),
            ]);
            $u->assignRole('employee');
        }
    }
}
