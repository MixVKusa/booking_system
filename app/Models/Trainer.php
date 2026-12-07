<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

class Trainer extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'trainer_category_id',
        'name',
        'phone',
        'bio',
        'experience_years',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'experience_years' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(TrainerCategory::class, 'trainer_category_id');
    }

    public function availabilities(): HasMany
    {
        return $this->hasMany(TrainerAvailability::class);
    }

    public function slots(): HasMany
    {
        return $this->hasMany(TrainerSlot::class);
    }

    public function bookings(): HasManyThrough
    {
        return $this->hasManyThrough(Booking::class, TrainerSlot::class, 'trainer_id', 'trainer_slot_id');
    }

    public function hourlyPrice(): float
    {
        return (float) ($this->category?->price_per_hour ?? 0);
    }
}
