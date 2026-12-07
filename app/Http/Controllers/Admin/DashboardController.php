<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\HallHour;
use App\Models\Product;
use App\Models\Trainer;
use App\Models\TrainerAvailability;
use App\Models\User;
use App\Support\BookingPresenter;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $todayBookings = Booking::query()
            ->confirmed()
            ->where(function ($query) {
                $query->whereHas('hallSlot', fn ($slot) => $slot->whereDate('date', today()))
                    ->orWhereHas('trainerSlot', fn ($slot) => $slot->whereDate('date', today()));
            })
            ->count();

        $stats = [
            'visitors' => User::query()->where('role', User::ROLE_VISITOR)->count(),
            'trainers' => Trainer::query()->where('is_active', true)->count(),
            'bookings_today' => $todayBookings,
            'upcoming' => Booking::query()->upcoming()->count(),
            'revenue_month' => (float) Booking::query()
                ->confirmed()
                ->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()])
                ->sum('total'),
            'products' => Product::query()->where('is_active', true)->count(),
        ];

        $recent = Booking::query()
            ->with(['user', 'hallSlot.trainingType', 'trainerSlot.trainer.category', 'products', 'trainingType'])
            ->orderByDesc('created_at')
            ->limit(8)
            ->get()
            ->map(fn (Booking $booking) => BookingPresenter::booking($booking));

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats,
            'recentBookings' => $recent,
            'schedule' => [
                'hall_hours' => HallHour::query()->where('is_active', true)->count(),
                'trainer_availability' => TrainerAvailability::query()->where('is_active', true)->count(),
                'horizon_days' => (int) config('booking.horizon_days', 30),
            ],
        ]);
    }
}
