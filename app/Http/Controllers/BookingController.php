<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\HallSlot;
use App\Models\Product;
use App\Models\TrainerSlot;
use App\Services\BookingService;
use App\Support\BookingPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function __construct(private readonly BookingService $bookings)
    {
    }

    public function index(Request $request): Response
    {
        $bookings = Booking::query()
            ->with(['hallSlot.trainingType', 'trainerSlot.trainer.category', 'products', 'user'])
            ->where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Booking $booking) => BookingPresenter::booking($booking));

        [$upcoming, $history] = $bookings->partition(
            fn ($booking) => $booking['status'] === Booking::STATUS_CONFIRMED && $booking['can_cancel']
        );

        return Inertia::render('Bookings/Index', [
            'upcoming' => $upcoming->values(),
            'history' => $history->values(),
        ]);
    }

    public function create(Request $request): Response|RedirectResponse
    {
        $data = $request->validate([
            'type' => ['required', 'in:hall,trainer'],
            'slot' => ['required', 'integer'],
        ]);

        $user = $request->user();

        if ($data['type'] === 'hall') {
            $slot = HallSlot::query()
                ->with('trainingType')
                ->withCount(['confirmedBookings as confirmed_bookings_count'])
                ->findOrFail($data['slot']);

            if (! $slot->trainingType || $slot->trainingType->is_trainer_based) {
                return redirect()->route('schedule.index')->with('error', 'Для этого вида тренировки нужна запись к тренеру.');
            }

            if ($slot->startDateTime()->isPast()) {
                return redirect()->route('schedule.index')->with('error', 'Это время уже прошло.');
            }

            $alreadyBooked = Booking::query()
                ->where('user_id', $user->id)
                ->where('hall_slot_id', $slot->id)
                ->where('status', Booking::STATUS_CONFIRMED)
                ->exists();

            $slotPayload = [
                'kind' => 'hall',
                'id' => $slot->id,
                'date' => $slot->date->toDateString(),
                'starts_at' => substr($slot->starts_at, 0, 5),
                'ends_at' => substr($slot->ends_at, 0, 5),
                'price' => (float) $slot->trainingType->price,
                'capacity' => $slot->capacity,
                'left' => $slot->seatsLeft(),
                'type' => [
                    'name' => $slot->trainingType->name,
                    'description' => $slot->trainingType->description,
                    'capacity' => $slot->trainingType->capacity,
                ],
                'trainer' => null,
                'already_booked' => $alreadyBooked,
            ];
        } else {
            $slot = TrainerSlot::query()
                ->with(['trainer.category', 'booking'])
                ->findOrFail($data['slot']);

            if ($slot->startDateTime()->isPast()) {
                return redirect()->route('schedule.index')->with('error', 'Это время уже прошло.');
            }

            if ($slot->booking) {
                return redirect()->route('schedule.index')->with('error', 'Это время уже занято другим клиентом.');
            }

            if (! $slot->trainer || ! $slot->trainer->is_active) {
                return redirect()->route('schedule.index')->with('error', 'Тренер сейчас не принимает записи.');
            }

            $slotPayload = [
                'kind' => 'trainer',
                'id' => $slot->id,
                'date' => $slot->date->toDateString(),
                'starts_at' => substr($slot->starts_at, 0, 5),
                'ends_at' => substr($slot->ends_at, 0, 5),
                'price' => $slot->trainer->hourlyPrice(),
                'capacity' => 1,
                'left' => 1,
                'type' => [
                    'name' => 'Индивидуальная тренировка с тренером',
                    'description' => 'Персональное занятие один на один, 60 минут.',
                    'capacity' => 1,
                ],
                'trainer' => [
                    'id' => $slot->trainer->id,
                    'name' => $slot->trainer->name,
                    'category' => $slot->trainer->category?->name,
                    'experience_years' => $slot->trainer->experience_years,
                    'bio' => $slot->trainer->bio,
                ],
                'already_booked' => false,
            ];
        }

        $products = Product::query()
            ->where('is_active', true)
            ->where('stock', '>', 0)
            ->orderBy('category')
            ->orderBy('name')
            ->get()
            ->map(fn (Product $product) => [
                'id' => $product->id,
                'name' => $product->name,
                'category' => $product->category,
                'description' => $product->description,
                'price' => (float) $product->price,
                'stock' => $product->stock,
            ]);

        return Inertia::render('Bookings/Create', [
            'slot' => $slotPayload,
            'products' => $products,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'type' => ['required', 'in:hall,trainer'],
            'slot_id' => ['required', 'integer'],
            'notes' => ['nullable', 'string', 'max:500'],
            'products' => ['array'],
            'products.*.id' => ['required', 'integer', 'exists:products,id'],
            'products.*.quantity' => ['required', 'integer', 'min:0', 'max:50'],
        ]);

        $products = collect($data['products'] ?? [])
            ->map(fn ($item) => ['id' => (int) $item['id'], 'quantity' => (int) $item['quantity']])
            ->all();

        if ($data['type'] === 'hall') {
            $slot = HallSlot::query()->findOrFail($data['slot_id']);
            $booking = $this->bookings->bookHallSlot($request->user(), $slot, $products, $data['notes'] ?? null);
        } else {
            $slot = TrainerSlot::query()->findOrFail($data['slot_id']);
            $booking = $this->bookings->bookTrainerSlot($request->user(), $slot, $products, $data['notes'] ?? null);
        }

        return redirect()->route('bookings.index')
            ->with('success', "Бронь {$booking->number()} оформлена. Ждём вас!");
    }

    public function cancel(Booking $booking): RedirectResponse
    {
        $this->bookings->cancel($booking, request()->user());

        return back()->with('success', 'Бронь отменена, товары возвращены в наличие.');
    }
}
