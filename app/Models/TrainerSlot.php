<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class TrainerSlot extends Model
{
    use HasFactory;

    protected $fillable = [
        'trainer_id',
        'date',
        'starts_at',
        'ends_at',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
        ];
    }

    public function trainer(): BelongsTo
    {
        return $this->belongsTo(Trainer::class);
    }

    public function booking(): HasOne
    {
        return $this->hasOne(Booking::class)->where('status', Booking::STATUS_CONFIRMED);
    }

    public function scopeUpcoming(Builder $query): void
    {
        $query->whereDate('date', '>=', today());
    }

    public function scopeAvailable(Builder $query): void
    {
        $query->upcoming()->whereDoesntHave('booking');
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

    public function isBooked(): bool
    {
        return $this->booking()->exists();
    }
}
