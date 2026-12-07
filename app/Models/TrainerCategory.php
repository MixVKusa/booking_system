<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TrainerCategory extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'price_per_hour',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'price_per_hour' => 'decimal:2',
            'sort_order' => 'integer',
        ];
    }

    public function trainers(): HasMany
    {
        return $this->hasMany(Trainer::class);
    }
}
