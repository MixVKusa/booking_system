<?php

namespace App\Services;

use App\Models\HallHour;
use App\Models\HallSlot;
use App\Models\Trainer;
use App\Models\TrainerSlot;
use App\Models\TrainingType;
use Carbon\Carbon;

class ScheduleService
{
    public int $horizonDays;

    public function __construct()
    {
        $this->horizonDays = (int) config('booking.horizon_days', 30);
    }

    public function regenerateAll(): void
    {
        $this->regenerateHallSlots();

        Trainer::query()->each(fn (Trainer $trainer) => $this->regenerateTrainerSlots($trainer));
    }

    public function regenerateHallSlots(): void
    {
        $types = TrainingType::query()
            ->where('is_active', true)
            ->where('is_trainer_based', false)
            ->get();

        $hours = HallHour::query()
            ->where('is_active', true)
            ->orderBy('opens_at')
            ->get()
            ->groupBy('weekday');

        $valid = [];
        $from = today()->copy();
        $to = today()->copy()->addDays($this->horizonDays - 1);

        for ($date = $from->copy(); $date->lessThanOrEqualTo($to); $date->addDay()) {
            foreach ($hours->get($date->dayOfWeekIso, collect()) as $hour) {
                $open = Carbon::parse($date->toDateString().' '.$hour->opens_at);
                $close = Carbon::parse($date->toDateString().' '.$hour->closes_at);

                if ($close->lessThanOrEqualTo($open)) {
                    continue;
                }

                for ($start = $open->copy(); $start->copy()->addHour()->lessThanOrEqualTo($close); $start->addHour()) {
                    foreach ($types as $type) {
                        $this->upsertHallSlot($type, $date, $start);

                        $valid[$type->id.'|'.$date->toDateString().'|'.$start->format('H:i:s')] = true;
                    }
                }
            }
        }

        HallSlot::query()
            ->whereDate('date', '>=', today())
            ->whereDoesntHave('bookings')
            ->get()
            ->each(function (HallSlot $slot) use ($valid) {
                $key = $slot->training_type_id.'|'.$slot->date->toDateString().'|'.$slot->starts_at;

                if (! isset($valid[$key])) {
                    $slot->delete();
                }
            });
    }

    public function regenerateTrainerSlots(Trainer $trainer): void
    {
        $valid = [];
        $from = today()->copy();
        $to = today()->copy()->addDays($this->horizonDays - 1);

        if (! $trainer->is_active) {
            $this->pruneTrainerSlots($trainer, []);

            return;
        }

        $availabilities = $trainer->availabilities()
            ->where('is_active', true)
            ->orderBy('starts_at')
            ->get()
            ->groupBy('weekday');

        for ($date = $from->copy(); $date->lessThanOrEqualTo($to); $date->addDay()) {
            foreach ($availabilities->get($date->dayOfWeekIso, collect()) as $availability) {
                $start = Carbon::parse($date->toDateString().' '.$availability->starts_at);
                $end = Carbon::parse($date->toDateString().' '.$availability->ends_at);

                if ($end->lessThanOrEqualTo($start)) {
                    continue;
                }

                for ($cursor = $start->copy(); $cursor->copy()->addHour()->lessThanOrEqualTo($end); $cursor->addHour()) {
                    $this->upsertTrainerSlot($trainer, $date, $cursor);

                    $valid[$date->toDateString().'|'.$cursor->format('H:i:s')] = true;
                }
            }
        }

        $this->pruneTrainerSlots($trainer, $valid);
    }

    private function upsertHallSlot(TrainingType $type, Carbon $date, Carbon $start): void
    {
        $endsAt = $start->copy()->addHour()->format('H:i:s');

        $slot = HallSlot::query()
            ->where('training_type_id', $type->id)
            ->whereDate('date', $date->toDateString())
            ->where('starts_at', $start->format('H:i:s'))
            ->first();

        if ($slot) {
            $slot->update([
                'ends_at' => $endsAt,
                'capacity' => $type->capacity,
            ]);

            return;
        }

        HallSlot::query()->create([
            'training_type_id' => $type->id,
            'date' => $date->toDateString(),
            'starts_at' => $start->format('H:i:s'),
            'ends_at' => $endsAt,
            'capacity' => $type->capacity,
        ]);
    }

    private function upsertTrainerSlot(Trainer $trainer, Carbon $date, Carbon $start): void
    {
        $endsAt = $start->copy()->addHour()->format('H:i:s');

        $slot = TrainerSlot::query()
            ->where('trainer_id', $trainer->id)
            ->whereDate('date', $date->toDateString())
            ->where('starts_at', $start->format('H:i:s'))
            ->first();

        if ($slot) {
            $slot->update(['ends_at' => $endsAt]);

            return;
        }

        TrainerSlot::query()->create([
            'trainer_id' => $trainer->id,
            'date' => $date->toDateString(),
            'starts_at' => $start->format('H:i:s'),
            'ends_at' => $endsAt,
        ]);
    }

    private function pruneTrainerSlots(Trainer $trainer, array $valid): void
    {
        $trainer->slots()
            ->whereDate('date', '>=', today())
            ->whereDoesntHave('booking')
            ->get()
            ->each(function (TrainerSlot $slot) use ($valid) {
                $key = $slot->date->toDateString().'|'.$slot->starts_at;

                if (! isset($valid[$key])) {
                    $slot->delete();
                }
            });
    }
}
