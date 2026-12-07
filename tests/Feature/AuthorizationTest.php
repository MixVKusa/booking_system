<?php

namespace Tests\Feature;

use App\Models\Trainer;
use App\Models\TrainerCategory;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AuthorizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    public function test_guest_is_redirected_to_login_from_bookings(): void
    {
        $this->get('/bookings')->assertRedirect('/login');
    }

    public function test_visitor_cannot_open_admin_panel(): void
    {
        $visitor = $this->user(User::ROLE_VISITOR);

        $this->actingAs($visitor)->get('/admin')->assertForbidden();
    }

    public function test_trainer_cannot_open_admin_panel(): void
    {
        $trainer = $this->user(User::ROLE_TRAINER);

        $this->actingAs($trainer)->get('/admin')->assertForbidden();
    }

    public function test_admin_can_open_dashboard(): void
    {
        $admin = $this->user(User::ROLE_ADMIN);

        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Admin/Dashboard')->has('stats'));
    }

    public function test_visitor_can_open_schedule_and_home(): void
    {
        $this->get('/')->assertOk();
        $this->get('/schedule')->assertOk()->assertInertia(fn (Assert $page) => $page->component('Schedule/Index'));
    }

    public function test_trainer_with_profile_can_open_own_dashboard(): void
    {
        $user = $this->user(User::ROLE_TRAINER);
        $category = TrainerCategory::query()->create([
            'name' => 'Инструктор',
            'price_per_hour' => 1800,
        ]);

        Trainer::query()->create([
            'user_id' => $user->id,
            'trainer_category_id' => $category->id,
            'name' => 'Мария',
            'experience_years' => 5,
            'is_active' => true,
        ]);

        $this->actingAs($user)
            ->get('/trainer')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Trainer/Dashboard')->has('bookings'));
    }

    private function user(string $role): User
    {
        return User::query()->create([
            'name' => 'Пользователь',
            'email' => $role.uniqid().'@test.ru',
            'password' => 'password',
            'role' => $role,
        ]);
    }
}
