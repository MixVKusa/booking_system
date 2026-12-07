<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\HallHour;
use App\Models\HallSlot;
use App\Models\Trainer;
use App\Models\TrainerAvailability;
use App\Models\TrainerCategory;
use App\Models\TrainerSlot;
use App\Models\TrainingType;
use App\Models\User;
use App\Services\BookingService;
use App\Services\ScheduleService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ScheduleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    public function test_hall_slots_are_generated_from_opening_hours_and_types(): void
    {
        $tomorrow = today()->addDay();

        HallHour::query()->create([
            'weekday' => $tomorrow->dayOfWeekIso,
            'opens_at' => '09:00:00',
            'closes_at' => '11:00:00',
            'is_active' => true,
        ]);

        TrainingType::query()->create([
            'name' => 'Зал',
            'slug' => 'gym',
            'price' => 500,
            'capacity' => 30,
            'is_trainer_based' => false,
            'is_active' => true,
        ]);

        TrainingType::query()->create([
            'name' => 'Пилатес',
            'slug' => 'pilates',
            'price' => 800,
            'capacity' => 15,
            'is_trainer_based' => false,
            'is_active' => true,
        ]);

        app(ScheduleService::class)->regenerateHallSlots();

        $slots = HallSlot::query()->whereDate('date', $tomorrow->toDateString())->get();

        $this->assertCount(4, $slots);
        $this->assertSame(2, $slots->where('training_type_id', TrainingType::query()->where('slug', 'gym')->value('id'))->count());

        $gymSlot = $slots->firstWhere('starts_at', '09:00:00');
        $this->assertNotNull($gymSlot);
        $this->assertSame('10:00:00', $gymSlot->ends_at);
        $this->assertSame(30, $gymSlot->capacity);

        $pilatesSlot = $slots->first(fn (HallSlot $slot) => $slot->starts_at === '09:00:00' && $slot->capacity === 15);
        $this->assertNotNull($pilatesSlot);
    }

    public function test_hall_slots_are_not_created_after_closing(): void
    {
        $tomorrow = today()->addDay();

        HallHour::query()->create([
            'weekday' => $tomorrow->dayOfWeekIso,
            'opens_at' => '09:00:00',
            'closes_at' => '10:00:00',
            'is_active' => true,
        ]);

        TrainingType::query()->create([
            'name' => 'Зал',
            'slug' => 'gym',
            'price' => 500,
            'capacity' => 30,
            'is_trainer_based' => false,
            'is_active' => true,
        ]);

        app(ScheduleService::class)->regenerateHallSlots();

        $slots = HallSlot::query()->whereDate('date', $tomorrow->toDateString())->get();

        $this->assertCount(1, $slots);
        $this->assertSame('09:00:00', $slots->first()->starts_at);
        $this->assertSame('10:00:00', $slots->first()->ends_at);
    }

    public function test_trainer_slots_are_generated_from_availability(): void
    {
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

        TrainerAvailability::query()->create([
            'trainer_id' => $trainer->id,
            'weekday' => $tomorrow->dayOfWeekIso,
            'starts_at' => '10:00:00',
            'ends_at' => '12:00:00',
            'is_active' => true,
        ]);

        app(ScheduleService::class)->regenerateTrainerSlots($trainer);

        $slots = TrainerSlot::query()
            ->where('trainer_id', $trainer->id)
            ->whereDate('date', $tomorrow->toDateString())
            ->get();

        $this->assertCount(2, $slots);
        $this->assertNotNull($slots->firstWhere('starts_at', '10:00:00'));
        $this->assertNotNull($slots->firstWhere('starts_at', '11:00:00'));
        $this->assertNull($slots->firstWhere('starts_at', '12:00:00'));
    }

    public function test_regeneration_keeps_booked_slots_but_removes_free_ones(): void
    {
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

        $availability = TrainerAvailability::query()->create([
            'trainer_id' => $trainer->id,
            'weekday' => $tomorrow->dayOfWeekIso,
            'starts_at' => '10:00:00',
            'ends_at' => '12:00:00',
            'is_active' => true,
        ]);

        $schedule = app(ScheduleService::class);
        $schedule->regenerateTrainerSlots($trainer);

        $slot = $trainer->slots()->where('starts_at', '10:00:00')->firstOrFail();
        $visitor = User::query()->create([
            'name' => 'Иван',
            'email' => 'visitor@test.ru',
            'password' => 'password',
            'role' => User::ROLE_VISITOR,
        ]);

        app(BookingService::class)->bookTrainerSlot($visitor, $slot);

        $availability->delete();
        $schedule->regenerateTrainerSlots($trainer);

        $this->assertDatabaseHas('trainer_slots', ['id' => $slot->id]);
        $this->assertSame(1, Booking::query()->where('trainer_slot_id', $slot->id)->count());
        $this->assertSame(1, TrainerSlot::query()->where('trainer_id', $trainer->id)->count());
    }

    public function test_inactive_trainer_gets_no_free_slots(): void
    {
        $tomorrow = today()->addDay();
        $category = TrainerCategory::query()->create([
            'name' => 'Инструктор',
            'price_per_hour' => 1800,
        ]);
        $trainer = Trainer::query()->create([
            'trainer_category_id' => $category->id,
            'name' => 'Мария',
            'experience_years' => 5,
            'is_active' => false,
        ]);

        TrainerAvailability::query()->create([
            'trainer_id' => $trainer->id,
            'weekday' => $tomorrow->dayOfWeekIso,
            'starts_at' => '10:00:00',
            'ends_at' => '12:00:00',
            'is_active' => true,
        ]);

        app(ScheduleService::class)->regenerateTrainerSlots($trainer);

        $this->assertSame(0, TrainerSlot::query()->where('trainer_id', $trainer->id)->count());
    }

    public function test_hall_schedule_regeneration_is_idempotent(): void
    {
        $tomorrow = today()->addDay();

        HallHour::query()->create([
            'weekday' => $tomorrow->dayOfWeekIso,
            'opens_at' => '09:00:00',
            'closes_at' => '11:00:00',
            'is_active' => true,
        ]);

        TrainingType::query()->create([
            'name' => 'Зал',
            'slug' => 'gym',
            'price' => 500,
            'capacity' => 30,
            'is_trainer_based' => false,
            'is_active' => true,
        ]);

        $schedule = app(ScheduleService::class);
        $schedule->regenerateHallSlots();
        $firstCount = HallSlot::query()->whereDate('date', $tomorrow->toDateString())->count();

        $schedule->regenerateHallSlots();
        $secondCount = HallSlot::query()->whereDate('date', $tomorrow->toDateString())->count();

        $this->assertSame(2, $firstCount);
        $this->assertSame($firstCount, $secondCount);
    }

    public function test_trainer_schedule_regeneration_is_idempotent(): void
    {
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

        TrainerAvailability::query()->create([
            'trainer_id' => $trainer->id,
            'weekday' => $tomorrow->dayOfWeekIso,
            'starts_at' => '10:00:00',
            'ends_at' => '12:00:00',
            'is_active' => true,
        ]);

        $schedule = app(ScheduleService::class);
        $schedule->regenerateTrainerSlots($trainer);
        $firstCount = TrainerSlot::query()
            ->where('trainer_id', $trainer->id)
            ->whereDate('date', $tomorrow->toDateString())
            ->count();

        $schedule->regenerateTrainerSlots($trainer);
        $secondCount = TrainerSlot::query()
            ->where('trainer_id', $trainer->id)
            ->whereDate('date', $tomorrow->toDateString())
            ->count();

        $this->assertSame(2, $firstCount);
        $this->assertSame($firstCount, $secondCount);
    }
}
