<?php

namespace Tests\Feature;

use App\Models\HallSlot;
use App\Models\Product;
use App\Models\Trainer;
use App\Models\TrainerCategory;
use App\Models\TrainingType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    public function test_admin_creates_trainer_with_account(): void
    {
        $admin = $this->admin();
        $category = TrainerCategory::query()->create([
            'name' => 'Инструктор',
            'price_per_hour' => 1800,
        ]);

        $response = $this->actingAs($admin)->post('/admin/trainers', [
            'name' => 'Пётр Сидоров',
            'email' => 'petr@test.ru',
            'password' => 'password123',
            'phone' => '+7(900)-000-00-99',
            'trainer_category_id' => $category->id,
            'experience_years' => 6,
            'bio' => 'Тренер по ОФП',
            'is_active' => true,
        ]);

        $response->assertRedirect(route('admin.trainers.index'));

        $user = User::query()->where('email', 'petr@test.ru')->firstOrFail();
        $this->assertSame(User::ROLE_TRAINER, $user->role);
        $this->assertDatabaseHas('trainers', [
            'user_id' => $user->id,
            'name' => 'Пётр Сидоров',
            'trainer_category_id' => $category->id,
        ]);
    }

    public function test_admin_creates_training_type_and_schedule_is_regenerated(): void
    {
        $admin = $this->admin();
        $tomorrow = today()->addDay();

        $this->actingAs($admin)->post('/admin/hours', [
            'weekday' => $tomorrow->dayOfWeekIso,
            'opens_at' => '10:00',
            'closes_at' => '11:00',
            'is_active' => true,
        ])->assertRedirect();

        $this->actingAs($admin)->post('/admin/training-types', [
            'name' => 'Кроссфит',
            'slug' => 'crossfit',
            'description' => 'Групповое занятие',
            'price' => 750,
            'capacity' => 18,
            'is_trainer_based' => false,
            'is_active' => true,
            'sort_order' => 1,
        ])->assertRedirect(route('admin.training-types.index'));

        $type = TrainingType::query()->where('slug', 'crossfit')->firstOrFail();
        $this->assertSame(18, $type->capacity);

        $this->assertTrue(
            HallSlot::query()
                ->where('training_type_id', $type->id)
                ->whereDate('date', $tomorrow->toDateString())
                ->where('starts_at', '10:00:00')
                ->exists()
        );
    }

    public function test_admin_can_create_product(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/products', [
            'name' => 'Гейнер',
            'category' => 'Спортпит',
            'price' => 500,
            'stock' => 10,
            'is_active' => true,
        ])->assertRedirect(route('admin.products.index'));

        $this->assertDatabaseHas('products', [
            'name' => 'Гейнер',
            'price' => 500,
            'stock' => 10,
        ]);
    }

    public function test_admin_can_create_category(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/categories', [
            'name' => 'Топ-тренер',
            'description' => 'Высшая категория',
            'price_per_hour' => 4000,
            'sort_order' => 5,
        ])->assertRedirect(route('admin.categories.index'));

        $this->assertDatabaseHas('trainer_categories', ['name' => 'Топ-тренер', 'price_per_hour' => 4000]);
    }

    public function test_admin_can_add_trainer_availability_and_slots_are_generated(): void
    {
        $admin = $this->admin();
        $tomorrow = today()->addDay();

        $category = TrainerCategory::query()->create([
            'name' => 'Инструктор',
            'price_per_hour' => 1800,
        ]);
        $trainer = Trainer::query()->create([
            'trainer_category_id' => $category->id,
            'name' => 'Мария',
            'experience_years' => 5,
            'is_active' => true,
        ]);

        $this->actingAs($admin)->post('/admin/availability', [
            'trainer_id' => $trainer->id,
            'weekday' => $tomorrow->dayOfWeekIso,
            'starts_at' => '10:00',
            'ends_at' => '12:00',
            'is_active' => true,
        ])->assertRedirect();

        $this->assertDatabaseHas('trainer_availabilities', [
            'trainer_id' => $trainer->id,
            'starts_at' => '10:00:00',
            'ends_at' => '12:00:00',
        ]);

        $this->assertSame(
            2,
            $trainer->slots()->whereDate('date', $tomorrow->toDateString())->count()
        );
    }

    public function test_admin_can_regenerate_schedule_repeatedly(): void
    {
        $admin = $this->admin();
        $tomorrow = today()->addDay();

        $this->actingAs($admin)->post('/admin/hours', [
            'weekday' => $tomorrow->dayOfWeekIso,
            'opens_at' => '09:00',
            'closes_at' => '10:00',
            'is_active' => true,
        ])->assertRedirect();

        TrainingType::query()->create([
            'name' => 'Зал',
            'slug' => 'gym',
            'price' => 500,
            'capacity' => 30,
            'is_trainer_based' => false,
            'is_active' => true,
        ]);

        $this->actingAs($admin)->post('/admin/schedule/regenerate')->assertRedirect();
        $first = HallSlot::query()->whereDate('date', $tomorrow->toDateString())->count();

        $this->actingAs($admin)->post('/admin/schedule/regenerate')->assertRedirect();
        $second = HallSlot::query()->whereDate('date', $tomorrow->toDateString())->count();

        $this->assertSame(1, $first);
        $this->assertSame($first, $second);
    }

    public function test_admin_cannot_delete_trainer_with_bookings(): void
    {
        $admin = $this->admin();
        $category = TrainerCategory::query()->create([
            'name' => 'Инструктор',
            'price_per_hour' => 1800,
        ]);
        $trainer = Trainer::query()->create([
            'trainer_category_id' => $category->id,
            'name' => 'Мария',
            'experience_years' => 5,
            'is_active' => true,
        ]);
        $trainer->slots()->create([
            'date' => today()->addDay()->toDateString(),
            'starts_at' => '10:00:00',
            'ends_at' => '11:00:00',
        ]);

        $slot = $trainer->slots()->first();

        $this->actingAs($admin)->post('/bookings', [
            'type' => 'trainer',
            'slot_id' => $slot->id,
            'products' => [],
        ])->assertRedirect(route('bookings.index'));

        $this->actingAs($admin)->delete("/admin/trainers/{$trainer->id}")->assertRedirect();
        $this->assertDatabaseHas('trainers', ['id' => $trainer->id]);
    }

    private function admin(): User
    {
        return User::query()->create([
            'name' => 'Админ',
            'email' => 'admin'.uniqid().'@test.ru',
            'password' => 'password',
            'role' => User::ROLE_ADMIN,
        ]);
    }
}
