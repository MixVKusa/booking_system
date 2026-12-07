<?php

namespace App\Http\Controllers;

use App\Models\Trainer;
use App\Support\BookingPresenter;
use Inertia\Inertia;
use Inertia\Response;

class TrainerDirectoryController extends Controller
{
    public function index(): Response
    {
        $trainers = Trainer::query()
            ->with('category')
            ->withCount(['slots as available_slots_count' => function ($query) {
                $query->whereDate('date', '>=', today())
                    ->whereDoesntHave('booking');
            }])
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        return Inertia::render('Trainers/Index', [
            'trainers' => $trainers->map(fn (Trainer $trainer) => [
                'id' => $trainer->id,
                'name' => $trainer->name,
                'category' => $trainer->category?->name,
                'category_description' => $trainer->category?->description,
                'price_per_hour' => (float) ($trainer->category?->price_per_hour ?? 0),
                'experience_years' => $trainer->experience_years,
                'bio' => $trainer->bio,
                'available_slots_count' => (int) $trainer->available_slots_count,
            ])->values(),
        ]);
    }

    public function show(Trainer $trainer): Response
    {
        abort_unless($trainer->is_active, 404);

        $trainer->load(['category', 'availabilities' => fn ($query) => $query->where('is_active', true)->orderBy('weekday')->orderBy('starts_at')]);

        $slots = $trainer->slots()
            ->with('trainer.category')
            ->whereDate('date', '>=', today())
            ->whereDoesntHave('booking')
            ->orderBy('date')
            ->orderBy('starts_at')
            ->get()
            ->filter(fn ($slot) => $slot->startDateTime()->isFuture())
            ->groupBy(fn ($slot) => $slot->date->toDateString())
            ->map(fn ($group) => $group->map(fn ($slot) => BookingPresenter::trainerSlot($slot))->values())
            ->all();

        return Inertia::render('Trainers/Show', [
            'trainer' => [
                'id' => $trainer->id,
                'name' => $trainer->name,
                'category' => $trainer->category?->name,
                'category_description' => $trainer->category?->description,
                'price_per_hour' => $trainer->hourlyPrice(),
                'experience_years' => $trainer->experience_years,
                'bio' => $trainer->bio,
                'phone' => $trainer->phone,
            ],
            'schedule' => collect($slots)->map(fn ($slotsForDate, $date) => [
                'date' => $date,
                'slots' => $slotsForDate,
            ])->values(),
            'availabilities' => $trainer->availabilities->map(fn ($availability) => [
                'weekday' => $availability->weekdayLabel(),
                'starts_at' => substr($availability->starts_at, 0, 5),
                'ends_at' => substr($availability->ends_at, 0, 5),
            ])->values(),
        ]);
    }
}
