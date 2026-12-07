<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegistrationValidationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    public function test_registration_rejects_invalid_email_mask(): void
    {
        $this->post('/register', [
            'name' => 'Иван Петров',
            'email' => 'user@test',
            'phone' => '+7(900)-123-45-67',
            'password' => '12345678',
            'password_confirmation' => '12345678',
        ])->assertSessionHasErrors('email');

        $this->assertDatabaseMissing('users', ['email' => 'user@test']);
    }

    public function test_registration_rejects_invalid_phone_mask(): void
    {
        $this->post('/register', [
            'name' => 'Иван Петров',
            'email' => 'user@test.ru',
            'phone' => '+7 900 123-45-67',
            'password' => '12345678',
            'password_confirmation' => '12345678',
        ])->assertSessionHasErrors('phone');

        $this->assertDatabaseMissing('users', ['email' => 'user@test.ru']);
    }

    public function test_registration_accepts_valid_email_and_phone(): void
    {
        $this->post('/register', [
            'name' => 'Иван Петров',
            'email' => 'user@test.ru',
            'phone' => '+7(900)-123-45-67',
            'password' => '12345678',
            'password_confirmation' => '12345678',
        ])->assertRedirect('/schedule');

        $this->assertAuthenticated();
        $this->assertDatabaseHas('users', [
            'email' => 'user@test.ru',
            'phone' => '+7(900)-123-45-67',
            'role' => User::ROLE_VISITOR,
        ]);
    }

    public function test_login_rejects_invalid_email_mask(): void
    {
        $this->post('/login', [
            'email' => 'admin',
            'password' => '12345678',
        ])->assertSessionHasErrors('email');
    }
}
