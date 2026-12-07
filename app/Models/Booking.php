<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Booking extends Model
{
    use HasFactory;

    public const STATUS_CONFIRMED = 'confirmed';
    public const STATUS_CANCELLED = 'cancelled';

    protected $fillable = [
        'user_id',
        'hall_slot_id',
        'trainer_slot_id',
        'training_type_id',
        'price',
        'products_total',
        'total',
        'status',
        'notes',
        'cancelled_at',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'products_total' => 'decimal:2',
            'total' => 'decimal:2',
            'cancelled_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function hallSlot(): BelongsTo
    {
        return $this->belongsTo(HallSlot::class);
    }

    public function trainerSlot(): BelongsTo
    {
        return $this->belongsTo(TrainerSlot::class);
    }

    public function trainingType(): BelongsTo
    {
        return $this->belongsTo(TrainingType::class);
    }

    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'booking_product')
            ->withPivot(['quantity', 'unit_price'])
            ->withTimestamps();
    }

    public function scopeConfirmed(Builder $query): void
    {
        $query->where('status', self::STATUS_CONFIRMED);
    }

    public function scopeUpcoming(Builder $query): void
    {
        $query->where('status', self::STATUS_CONFIRMED)
            ->where(function (Builder $q) {
                $q->whereHas('hallSlot', fn (Builder $slot) => $slot->whereDate('date', '>=', today()))
                    ->orWhereHas('trainerSlot', fn (Builder $slot) => $slot->whereDate('date', '>=', today()));
            });
    }

    public function isCancelled(): bool
    {
        return $this->status === self::STATUS_CANCELLED;
    }

    public function startDateTime(): Carbon
    {
        return $this->hallSlot?->startDateTime() ?? $this->trainerSlot?->startDateTime() ?? now();
    }

    public function endDateTime(): Carbon
    {
        return $this->hallSlot?->endDateTime() ?? $this->trainerSlot?->endDateTime() ?? now();
    }

    public function canBeCancelled(): bool
    {
        return ! $this->isCancelled() && $this->startDateTime()->isFuture();
    }

    public function number(): string
    {
        return 'FR-'.str_pad((string) $this->id, 6, '0', STR_PAD_LEFT);
    }

    public function title(): string
    {
        if ($this->trainerSlot) {
            return 'Тренировка с тренером';
        }

        return $this->hallSlot?->trainingType?->name ?? $this->trainingType?->name ?? 'Тренировка';
    }

    public function trainerName(): ?string
    {
        return $this->trainerSlot?->trainer?->name;
    }

    public function slotDate(): ?Carbon
    {
        return $this->hallSlot?->date ?? $this->trainerSlot?->date;
    }
}
