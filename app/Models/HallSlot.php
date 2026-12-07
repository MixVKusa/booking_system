<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class HallSlot extends Model
{
    use HasFactory;

    protected $fillable = [
        'training_type_id',
        'date',
        'starts_at',
        'ends_at',
        'capacity',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'capacity' => 'integer',
        ];
    }

    public function trainingType(): BelongsTo
    {
        return $this->belongsTo(TrainingType::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    public function confirmedBookings(): HasMany
    {
        return $this->hasMany(Booking::class)->where('status', Booking::STATUS_CONFIRMED);
    }

    public function scopeUpcoming(Builder $query): void
    {
        $query->whereDate('date', '>=', today());
    }

    public function startDateTime(): Carbon
    {
        return Carbon::parse($this->date->toDateString().' '.$this->starts_at);
    }

    public function endDateTime(): Carbon
    {
        return Carbon::parse($this->date->toDateString().' '.$this->ends_at);
    }

    public function isPast(): bool
    {
        return $this->startDateTime()->isPast();
    }

    public function seatsTaken(): int
    {
        if (array_key_exists('confirmed_bookings_count', $this->attributes)) {
            return (int) $this->attributes['confirmed_bookings_count'];
        }

        return $this->confirmedBookings()->count();
    }

    public function seatsLeft(): int
    {
        return max(0, $this->capacity - $this->seatsTaken());
    }

    public function isFull(): bool
    {
        return $this->seatsLeft() <= 0;
    }
}
