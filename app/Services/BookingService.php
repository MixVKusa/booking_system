<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\HallSlot;
use App\Models\Product;
use App\Models\TrainerSlot;
use App\Models\TrainingType;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BookingService
{
    /**
     * @param  array<int, array{id: int|string, quantity: int|string}>  $products
     */
    public function bookHallSlot(User $user, HallSlot $slot, array $products = [], ?string $notes = null): Booking
    {
        return DB::transaction(function () use ($user, $slot, $products, $notes) {
            $slot = HallSlot::query()->with('trainingType')->lockForUpdate()->findOrFail($slot->id);

            if ($slot->trainingType?->is_trainer_based) {
                throw ValidationException::withMessages([
                    'slot' => 'Для этого вида тренировки нужна запись к тренеру.',
                ]);
            }

            if ($slot->startDateTime()->isPast()) {
                throw ValidationException::withMessages([
                    'slot' => 'Это время уже прошло, выберите другой слот.',
                ]);
            }

            $alreadyBooked = Booking::query()
                ->where('user_id', $user->id)
                ->where('hall_slot_id', $slot->id)
                ->where('status', Booking::STATUS_CONFIRMED)
                ->exists();

            if ($alreadyBooked) {
                throw ValidationException::withMessages([
                    'slot' => 'Вы уже записаны на это занятие.',
                ]);
            }

            $taken = Booking::query()
                ->where('hall_slot_id', $slot->id)
                ->where('status', Booking::STATUS_CONFIRMED)
                ->count();

            if ($taken >= $slot->capacity) {
                throw ValidationException::withMessages([
                    'slot' => 'Свободных мест на это время не осталось.',
                ]);
            }

            [$rows, $productsTotal] = $this->reserveProducts($products);
            $price = (float) $slot->trainingType->price;

            $booking = Booking::create([
                'user_id' => $user->id,
                'hall_slot_id' => $slot->id,
                'training_type_id' => $slot->training_type_id,
                'price' => $price,
                'products_total' => $productsTotal,
                'total' => $price + $productsTotal,
                'status' => Booking::STATUS_CONFIRMED,
                'notes' => $notes,
            ]);

            $this->attachProducts($booking, $rows);

            return $booking;
        });
    }

    /**
     * @param  array<int, array{id: int|string, quantity: int|string}>  $products
     */
    public function bookTrainerSlot(User $user, TrainerSlot $slot, array $products = [], ?string $notes = null): Booking
    {
        return DB::transaction(function () use ($user, $slot, $products, $notes) {
            $slot = TrainerSlot::query()->with('trainer.category')->lockForUpdate()->findOrFail($slot->id);
            $trainer = $slot->trainer;

            if (! $trainer || ! $trainer->is_active) {
                throw ValidationException::withMessages([
                    'slot' => 'Этот тренер сейчас не принимает записи.',
                ]);
            }

            if ($slot->startDateTime()->isPast()) {
                throw ValidationException::withMessages([
                    'slot' => 'Это время уже прошло, выберите другой слот.',
                ]);
            }

            $taken = Booking::query()
                ->where('trainer_slot_id', $slot->id)
                ->where('status', Booking::STATUS_CONFIRMED)
                ->exists();

            if ($taken) {
                throw ValidationException::withMessages([
                    'slot' => 'Это время уже занято, выберите другой слот.',
                ]);
            }

            [$rows, $productsTotal] = $this->reserveProducts($products);
            $price = $trainer->hourlyPrice();

            $booking = Booking::create([
                'user_id' => $user->id,
                'trainer_slot_id' => $slot->id,
                'training_type_id' => TrainingType::query()
                    ->where('is_trainer_based', true)
                    ->value('id'),
                'price' => $price,
                'products_total' => $productsTotal,
                'total' => $price + $productsTotal,
                'status' => Booking::STATUS_CONFIRMED,
                'notes' => $notes,
            ]);

            $this->attachProducts($booking, $rows);

            return $booking;
        });
    }

    public function cancel(Booking $booking, User $actor): void
    {
        if ($booking->isCancelled()) {
            return;
        }

        if (! $actor->isAdmin() && $booking->user_id !== $actor->id) {
            throw new AuthorizationException('Нельзя отменить чужую бронь.');
        }

        if ($booking->startDateTime()->isPast()) {
            throw ValidationException::withMessages([
                'booking' => 'Нельзя отменить прошедшее занятие.',
            ]);
        }

        DB::transaction(function () use ($booking) {
            $booking->loadMissing('products');
            $booking->update([
                'status' => Booking::STATUS_CANCELLED,
                'cancelled_at' => now(),
            ]);

            foreach ($booking->products as $product) {
                Product::query()
                    ->whereKey($product->id)
                    ->increment('stock', (int) $product->pivot->quantity);
            }
        });
    }

    /**
     * @param  array<int, array{id: int|string, quantity: int|string}>  $items
     * @return array{0: array<int, array{product_id: int, quantity: int, unit_price: float}>, 1: float}
     */
    private function reserveProducts(array $items): array
    {
        $quantities = collect($items)
            ->map(fn ($item) => [
                'id' => (int) ($item['id'] ?? 0),
                'quantity' => (int) ($item['quantity'] ?? 0),
            ])
            ->filter(fn ($item) => $item['quantity'] > 0)
            ->keyBy('id');

        if ($quantities->isEmpty()) {
            return [[], 0.0];
        }

        $products = Product::query()
            ->whereIn('id', $quantities->keys())
            ->where('is_active', true)
            ->get()
            ->keyBy('id');

        $rows = [];
        $total = 0.0;

        foreach ($quantities as $id => $item) {
            $product = $products->get($id);

            if (! $product) {
                throw ValidationException::withMessages([
                    'products' => 'Выбранный товар недоступен.',
                ]);
            }

            if ($product->stock < $item['quantity']) {
                throw ValidationException::withMessages([
                    'products' => "«{$product->name}»: в наличии только {$product->stock} шт.",
                ]);
            }

            $decremented = Product::query()
                ->whereKey($product->id)
                ->where('stock', '>=', $item['quantity'])
                ->decrement('stock', $item['quantity']);

            if (! $decremented) {
                throw ValidationException::withMessages([
                    'products' => "Не удалось зарезервировать «{$product->name}», попробуйте ещё раз.",
                ]);
            }

            $rows[] = [
                'product_id' => $product->id,
                'quantity' => $item['quantity'],
                'unit_price' => (float) $product->price,
            ];
            $total += (float) $product->price * $item['quantity'];
        }

        return [$rows, $total];
    }

    /**
     * @param  array<int, array{product_id: int, quantity: int, unit_price: float}>  $rows
     */
    private function attachProducts(Booking $booking, array $rows): void
    {
        foreach ($rows as $row) {
            $booking->products()->attach($row['product_id'], [
                'quantity' => $row['quantity'],
                'unit_price' => $row['unit_price'],
            ]);
        }
    }
}
