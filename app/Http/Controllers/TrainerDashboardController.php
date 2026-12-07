<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Support\BookingPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TrainerDashboardController extends Controller
{
    public function index(Request $request): Response|RedirectResponse
    {
        $trainer = $request->user()->trainer;

        if (! $trainer) {
            return redirect()->route('home')
                ->with('error', 'Для вашей учётной записи не создан профиль тренера. Обратитесь к администратору.');
        }

        $trainer->load(['category', 'availabilities' => fn ($query) => $query->orderBy('weekday')->orderBy('starts_at')]);

        $bookings = Booking::query()
            ->with(['trainerSlot.trainer.category', 'user', 'products'])
            ->whereHas('trainerSlot', fn ($query) => $query->where('trainer_id', $trainer->id))
            ->where('status', Booking::STATUS_CONFIRMED)
            ->get()
            ->filter(fn (Booking $booking) => $booking->startDateTime()->isFuture())
            ->sortBy(fn (Booking $booking) => $booking->startDateTime()->getTimestamp())
            ->values()
            ->map(fn (Booking $booking) => BookingPresenter::booking($booking));

        $weekStart = today()->startOfWeek();
        $weekEnd = today()->endOfWeek();

        $weekSessions = Booking::query()
            ->whereHas('trainerSlot', fn ($query) => $query->where('trainer_id', $trainer->id)
                ->whereBetween('date', [$weekStart->toDateString(), $weekEnd->toDateString()]))
            ->where('status', Booking::STATUS_CONFIRMED)
            ->count();

        $clients = Booking::query()
            ->whereHas('trainerSlot', fn ($query) => $query->where('trainer_id', $trainer->id))
            ->where('status', Booking::STATUS_CONFIRMED)
            ->distinct()
            ->count('user_id');

        $revenue = Booking::query()
            ->whereHas('trainerSlot', fn ($query) => $query->where('trainer_id', $trainer->id))
            ->where('status', Booking::STATUS_CONFIRMED)
            ->sum('total');

        return Inertia::render('Trainer/Dashboard', [
            'trainer' => [
                'name' => $trainer->name,
                'category' => $trainer->category?->name,
                'price_per_hour' => $trainer->hourlyPrice(),
                'experience_years' => $trainer->experience_years,
                'bio' => $trainer->bio,
                'phone' => $trainer->phone,
            ],
            'bookings' => $bookings,
            'availabilities' => $trainer->availabilities->map(fn ($availability) => [
                'weekday' => $availability->weekdayLabel(),
                'starts_at' => substr($availability->starts_at, 0, 5),
                'ends_at' => substr($availability->ends_at, 0, 5),
            ])->values(),
            'stats' => [
                'week_sessions' => $weekSessions,
                'clients' => $clients,
                'upcoming' => $bookings->count(),
                'revenue' => (float) $revenue,
            ],
        ]);
    }
}
