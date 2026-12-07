<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\HallSlot;
use App\Models\Product;
use App\Models\Trainer;
use App\Models\TrainerCategory;
use App\Models\TrainerSlot;
use App\Models\TrainingType;
use App\Models\User;
use App\Services\BookingService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BookingTest extends TestCase
{
    use RefreshDatabase;

    private BookingService $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->service = app(BookingService::class);
    }

    public function test_hall_booking_reserves_seat_and_products(): void
    {
        $visitor = $this->visitor();
        $type = $this->trainingType(['price' => 500, 'capacity' => 30]);
        $slot = $this->hallSlot($type);
        $product = Product::query()->create([
            'name' => 'Изотоник',
            'category' => 'Спортпит',
            'price' => 200,
            'stock' => 5,
            'is_active' => true,
        ]);

        $booking = $this->service->bookHallSlot($visitor, $slot, [
            ['id' => $product->id, 'quantity' => 2],
        ], 'Первое занятие');

        $this->assertSame(Booking::STATUS_CONFIRMED, $booking->status);
        $this->assertEquals(900, (float) $booking->total);
        $this->assertEquals(400, (float) $booking->products_total);
        $this->assertSame(3, $product->fresh()->stock);
        $this->assertSame(29, $slot->fresh()->seatsLeft());
        $this->assertSame(1, $booking->products()->count());
    }

    public function test_slot_capacity_is_enforced(): void
    {
        $type = $this->trainingType(['capacity' => 1]);
        $slot = $this->hallSlot($type);

        $this->service->bookHallSlot($this->visitor(), $slot);

        $this->expectException(ValidationException::class);
        $this->service->bookHallSlot($this->visitor(), $slot);
    }

    public function test_visitor_cannot_book_the_same_slot_twice(): void
    {
        $type = $this->trainingType(['capacity' => 10]);
        $slot = $this->hallSlot($type);
        $visitor = $this->visitor();

        $this->service->bookHallSlot($visitor, $slot);

        $this->expectException(ValidationException::class);
        $this->service->bookHallSlot($visitor, $slot);
    }

    public function test_trainer_booking_uses_category_price_and_blocks_second_client(): void
    {
        $category = TrainerCategory::query()->create([
            'name' => 'Мастер-тренер',
            'price_per_hour' => 2500,
        ]);
        $trainer = Trainer::query()->create([
            'trainer_category_id' => $category->id,
            'name' => 'Алексей',
            'experience_years' => 10,
            'is_active' => true,
        ]);
        $slot = TrainerSlot::query()->create([
            'trainer_id' => $trainer->id,
            'date' => today()->addDay()->toDateString(),
            'starts_at' => '12:00:00',
            'ends_at' => '13:00:00',
        ]);

        $booking = $this->service->bookTrainerSlot($this->visitor(), $slot);
        $this->assertEquals(2500, (float) $booking->total);
        $this->assertSame($trainer->id, $booking->trainerSlot->trainer_id);

        $this->expectException(ValidationException::class);
        $this->service->bookTrainerSlot($this->visitor(), $slot);
    }

    public function test_cancel_returns_seat_and_products_to_stock(): void
    {
        $visitor = $this->visitor();
        $type = $this->trainingType(['capacity' => 5, 'price' => 400]);
        $slot = $this->hallSlot($type);
        $product = Product::query()->create([
            'name' => 'Батончик',
            'category' => 'Спортпит',
            'price' => 150,
            'stock' => 4,
            'is_active' => true,
        ]);

        $booking = $this->service->bookHallSlot($visitor, $slot, [
            ['id' => $product->id, 'quantity' => 2],
        ]);

        $this->assertSame(2, $product->fresh()->stock);
        $this->assertSame(4, $slot->fresh()->seatsLeft());

        $this->service->cancel($booking, $visitor);

        $this->assertTrue($booking->fresh()->isCancelled());
        $this->assertSame(4, $product->fresh()->stock);
        $this->assertSame(5, $slot->fresh()->seatsLeft());
        $this->assertSame(5, $slot->capacity);
    }

    public function test_visitor_cannot_cancel_someone_elses_booking(): void
    {
        $type = $this->trainingType();
        $slot = $this->hallSlot($type);
        $booking = $this->service->bookHallSlot($this->visitor(), $slot);

        $this->expectException(AuthorizationException::class);
        $this->service->cancel($booking, $this->visitor());
    }

    public function test_past_slot_cannot_be_booked(): void
    {
        $type = $this->trainingType();
        $slot = $this->hallSlot($type, today()->subDay()->toDateString());

        $this->expectException(ValidationException::class);
        $this->service->bookHallSlot($this->visitor(), $slot);
    }

    public function test_visitor_can_create_booking_through_http_endpoint(): void
    {
        $visitor = $this->visitor();
        $type = $this->trainingType(['price' => 500, 'capacity' => 20]);
        $slot = $this->hallSlot($type);

        $response = $this->actingAs($visitor)->post('/bookings', [
            'type' => 'hall',
            'slot_id' => $slot->id,
            'notes' => 'Тестовая бронь',
            'products' => [],
        ]);

        $response->assertRedirect(route('bookings.index'));
        $this->assertDatabaseHas('bookings', [
            'user_id' => $visitor->id,
            'hall_slot_id' => $slot->id,
            'status' => Booking::STATUS_CONFIRMED,
        ]);
    }

    public function test_cancelled_booking_moves_to_history_and_page_still_renders(): void
    {
        $visitor = $this->visitor();
        $type = $this->trainingType();
        $slot = $this->hallSlot($type);
        $booking = $this->service->bookHallSlot($visitor, $slot);

        $this->actingAs($visitor)
            ->post("/bookings/{$booking->id}/cancel")
            ->assertRedirect();

        $this->actingAs($visitor)
            ->get('/bookings')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Bookings/Index')
                ->has('history', 1)
                ->has('upcoming', 0));
    }

    private function visitor(): User
    {
        return User::query()->create([
            'name' => 'Иван',
            'email' => 'visitor'.uniqid().'@test.ru',
            'password' => 'password',
            'role' => User::ROLE_VISITOR,
        ]);
    }

    private function trainingType(array $attributes = []): TrainingType
    {
        return TrainingType::query()->create(array_merge([
            'name' => 'Зал',
            'slug' => 'gym-'.uniqid(),
            'price' => 500,
            'capacity' => 30,
            'is_trainer_based' => false,
            'is_active' => true,
        ], $attributes));
    }

    private function hallSlot(TrainingType $type, ?string $date = null): HallSlot
    {
        return HallSlot::query()->create([
            'training_type_id' => $type->id,
            'date' => $date ?? today()->addDay()->toDateString(),
            'starts_at' => '10:00:00',
            'ends_at' => '11:00:00',
            'capacity' => $type->capacity,
        ]);
    }
}
