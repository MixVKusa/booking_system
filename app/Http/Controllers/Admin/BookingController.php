<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Services\BookingService;
use App\Support\BookingPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'date' => $request->input('date'),
            'status' => $request->input('status'),
            'q' => $request->input('q'),
        ];

        $bookings = Booking::query()
            ->with(['user', 'hallSlot.trainingType', 'trainerSlot.trainer.category', 'products', 'trainingType'])
            ->when($filters['date'], function ($query, $date) {
                $query->where(function ($inner) use ($date) {
                    $inner->whereHas('hallSlot', fn ($slot) => $slot->whereDate('date', $date))
                        ->orWhereHas('trainerSlot', fn ($slot) => $slot->whereDate('date', $date));
                });
            })
            ->when(in_array($filters['status'], [Booking::STATUS_CONFIRMED, Booking::STATUS_CANCELLED], true), function ($query) use ($filters) {
                $query->where('status', $filters['status']);
            })
            ->when($filters['q'], function ($query, $search) {
                $query->whereHas('user', function ($user) use ($search) {
                    $user->where('name', 'like', '%'.$search.'%')
                        ->orWhere('email', 'like', '%'.$search.'%')
                        ->orWhere('phone', 'like', '%'.$search.'%');
                });
            })
            ->orderByDesc('created_at')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Booking $booking) => BookingPresenter::booking($booking));

        return Inertia::render('Admin/Bookings/Index', [
            'bookings' => $bookings,
            'filters' => $filters,
        ]);
    }

    public function cancel(Request $request, Booking $booking, BookingService $bookings): RedirectResponse
    {
        $bookings->cancel($booking, $request->user());

        return back()->with('success', "Бронь {$booking->number()} отменена.");
    }
}
