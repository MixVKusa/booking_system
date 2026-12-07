<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\HallSlot;
use App\Models\Trainer;
use App\Models\TrainingType;
use App\Support\BookingPresenter;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ScheduleController extends Controller
{
    public function index(Request $request): Response
    {
        $horizon = (int) config('booking.horizon_days', 30);

        $date = $request->filled('date')
            ? Carbon::parse($request->string('date')->toString())->startOfDay()
            : today()->startOfDay();

        if ($date->lt(today()) || $date->greaterThan(today()->copy()->addDays($horizon - 1))) {
            $date = today()->startOfDay();
        }

        $types = TrainingType::query()
            ->where('is_active', true)
            ->where('is_trainer_based', false)
            ->orderBy('sort_order')
            ->get();

        $slots = HallSlot::query()
            ->with('trainingType')
            ->withCount(['confirmedBookings as confirmed_bookings_count'])
            ->whereDate('date', $date->toDateString())
            ->whereIn('training_type_id', $types->pluck('id'))
            ->orderBy('starts_at')
            ->get()
            ->filter(fn (HallSlot $slot) => $slot->startDateTime()->isFuture())
            ->map(fn (HallSlot $slot) => BookingPresenter::hallSlot($slot))
            ->groupBy('type.id');

        $trainers = Trainer::query()
            ->with(['category', 'slots' => function ($query) use ($date) {
                $query->with('booking')
                    ->whereDate('date', $date->toDateString())
                    ->orderBy('starts_at');
            }])
            ->where('is_active', true)
            ->orderBy('name')
            ->get()
            ->map(function (Trainer $trainer) use ($date) {
                $freeSlots = $trainer->slots
                    ->filter(fn ($slot) => ! $slot->booking && $slot->startDateTime()->isFuture())
                    ->values()
                    ->map(fn ($slot) => [
                        'id' => $slot->id,
                        'starts_at' => substr($slot->starts_at, 0, 5),
                        'ends_at' => substr($slot->ends_at, 0, 5),
                    ]);

                return [
                    'id' => $trainer->id,
                    'name' => $trainer->name,
                    'category' => $trainer->category?->name,
                    'price' => $trainer->hourlyPrice(),
                    'experience_years' => $trainer->experience_years,
                    'slots' => $freeSlots,
                ];
            })
            ->filter(fn ($trainer) => $trainer['slots']->isNotEmpty())
            ->values();

        $user = $request->user();
        $bookedHallSlots = $user
            ? Booking::query()
                ->where('user_id', $user->id)
                ->where('status', Booking::STATUS_CONFIRMED)
                ->whereNotNull('hall_slot_id')
                ->pluck('hall_slot_id')
                ->all()
            : [];

        $bookedTrainerSlots = $user
            ? Booking::query()
                ->where('user_id', $user->id)
                ->where('status', Booking::STATUS_CONFIRMED)
                ->whereNotNull('trainer_slot_id')
                ->pluck('trainer_slot_id')
                ->all()
            : [];

        return Inertia::render('Schedule/Index', [
            'date' => $date->toDateString(),
            'dates' => $this->dateStrip(14),
            'types' => $types->map(fn (TrainingType $type) => [
                'id' => $type->id,
                'name' => $type->name,
                'slug' => $type->slug,
                'price' => (float) $type->price,
                'capacity' => $type->capacity,
            ])->values(),
            'hallSlots' => $slots->map(fn ($group) => $group->values())->all(),
            'trainers' => $trainers,
            'bookedHallSlotIds' => array_map('intval', $bookedHallSlots),
            'bookedTrainerSlotIds' => array_map('intval', $bookedTrainerSlots),
            'isAuthenticated' => (bool) $user,
        ]);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function dateStrip(int $days): array
    {
        $weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
        $months = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

        return collect(range(0, $days - 1))
            ->map(function (int $offset) use ($weekdays, $months) {
                $day = today()->copy()->addDays($offset);

                return [
                    'value' => $day->toDateString(),
                    'weekday' => $weekdays[$day->dayOfWeekIso - 1],
                    'day' => $day->day,
                    'month' => $months[$day->month - 1],
                    'is_today' => $day->isToday(),
                ];
            })
            ->all();
    }
}
