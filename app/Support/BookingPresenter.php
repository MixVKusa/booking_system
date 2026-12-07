<?php

namespace App\Support;

use App\Models\Booking;
use App\Models\HallSlot;
use App\Models\TrainerSlot;

class BookingPresenter
{
    public static function booking(Booking $booking): array
    {
        $booking->loadMissing([
            'hallSlot.trainingType',
            'trainerSlot.trainer.category',
            'trainingType',
            'products',
            'user',
        ]);

        $start = $booking->startDateTime();
        $end = $booking->endDateTime();
        $trainer = $booking->trainerSlot?->trainer;

        return [
            'id' => $booking->id,
            'number' => $booking->number(),
            'status' => $booking->status,
            'type' => $booking->trainer_slot_id ? 'trainer' : 'hall',
            'title' => $booking->title(),
            'trainer' => $trainer ? $trainer->name : null,
            'trainer_category' => $trainer?->category?->name,
            'date' => $start->format('Y-m-d'),
            'starts_at' => $start->format('H:i'),
            'ends_at' => $end->format('H:i'),
            'price' => (float) $booking->price,
            'products_total' => (float) $booking->products_total,
            'total' => (float) $booking->total,
            'notes' => $booking->notes,
            'can_cancel' => $booking->canBeCancelled(),
            'created_at' => $booking->created_at?->format('d.m.Y H:i'),
            'visitor' => $booking->user?->name,
            'visitor_email' => $booking->user?->email,
            'visitor_phone' => $booking->user?->phone,
            'products' => $booking->products->map(fn ($product) => [
                'name' => $product->name,
                'category' => $product->category,
                'quantity' => (int) $product->pivot->quantity,
                'unit_price' => (float) $product->pivot->unit_price,
                'sum' => (float) $product->pivot->unit_price * (int) $product->pivot->quantity,
            ])->values()->all(),
        ];
    }

    public static function hallSlot(HallSlot $slot): array
    {
        return [
            'id' => $slot->id,
            'date' => $slot->date->format('Y-m-d'),
            'starts_at' => substr($slot->starts_at, 0, 5),
            'ends_at' => substr($slot->ends_at, 0, 5),
            'capacity' => $slot->capacity,
            'taken' => $slot->seatsTaken(),
            'left' => $slot->seatsLeft(),
            'price' => (float) ($slot->trainingType?->price ?? 0),
            'type' => $slot->trainingType ? [
                'id' => $slot->trainingType->id,
                'name' => $slot->trainingType->name,
                'slug' => $slot->trainingType->slug,
                'capacity' => $slot->trainingType->capacity,
                'duration' => 60,
            ] : null,
        ];
    }

    public static function trainerSlot(TrainerSlot $slot): array
    {
        return [
            'id' => $slot->id,
            'date' => $slot->date->format('Y-m-d'),
            'starts_at' => substr($slot->starts_at, 0, 5),
            'ends_at' => substr($slot->ends_at, 0, 5),
            'trainer' => [
                'id' => $slot->trainer->id,
                'name' => $slot->trainer->name,
                'category' => $slot->trainer->category?->name,
                'price' => (float) ($slot->trainer->category?->price_per_hour ?? 0),
                'experience_years' => $slot->trainer->experience_years,
            ],
        ];
    }
}
