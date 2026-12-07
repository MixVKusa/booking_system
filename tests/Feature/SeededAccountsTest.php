<?php

namespace Tests\Feature;

use App\Models\Trainer;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SeededAccountsTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_leaves_only_admin_and_trainer_with_new_credentials(): void
    {
        User::query()->create([
            'name' => 'Лишний пользователь',
            'email' => 'extra@test.ru',
            'password' => 'password',
            'role' => User::ROLE_VISITOR,
        ]);

        $this->seed();

        $this->assertSame(2, User::query()->count());
        $this->assertSame(0, User::query()->where('role', User::ROLE_VISITOR)->count());
        $this->assertSame(1, Trainer::query()->count());

        $admin = User::query()->where('email', 'admin@test.ru')->firstOrFail();
        $this->assertTrue($admin->isAdmin());
        $this->assertTrue(Hash::check('12345678', $admin->password));
        $this->assertMatchesRegularExpression('/^\+7\(9\d{2}\)-\d{3}-\d{2}-\d{2}$/', $admin->phone);

        $trainerUser = User::query()->where('email', 'maria@test.ru')->firstOrFail();
        $this->assertTrue($trainerUser->isTrainer());
        $this->assertTrue(Hash::check('12345678', $trainerUser->password));
        $this->assertNotNull($trainerUser->trainer);
    }

    public function test_seeded_accounts_can_authenticate(): void
    {
        $this->seed();

        $this->post('/login', [
            'email' => 'admin@test.ru',
            'password' => '12345678',
        ])->assertRedirect('/admin');
        $this->assertAuthenticated();

        $this->post('/logout');

        $this->post('/login', [
            'email' => 'maria@test.ru',
            'password' => '12345678',
        ])->assertRedirect('/trainer');
        $this->assertAuthenticated();
    }
}
