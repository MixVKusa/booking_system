<?php

namespace App\Http\Controllers;

use App\Models\Trainer;
use App\Models\TrainerCategory;
use App\Models\TrainingType;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        $trainingTypes = TrainingType::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        $groupTypes = $trainingTypes->where('is_trainer_based', false)->values();
        $personalType = $trainingTypes->firstWhere('is_trainer_based', true);

        $categories = TrainerCategory::query()
            ->orderBy('sort_order')
            ->withCount(['trainers' => fn ($query) => $query->where('is_active', true)])
            ->get();

        $trainers = Trainer::query()
            ->with('category')
            ->where('is_active', true)
            ->orderByDesc('experience_years')
            ->limit(6)
            ->get();

        return Inertia::render('Home', [
            'trainingTypes' => $groupTypes->map(fn (TrainingType $type) => [
                'id' => $type->id,
                'name' => $type->name,
                'slug' => $type->slug,
                'description' => $type->description,
                'price' => (float) $type->price,
                'capacity' => $type->capacity,
            ])->values(),
            'personalType' => $personalType ? [
                'id' => $personalType->id,
                'name' => $personalType->name,
                'description' => $personalType->description,
            ] : null,
            'categories' => $categories->map(fn (TrainerCategory $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'description' => $category->description,
                'price_per_hour' => (float) $category->price_per_hour,
                'trainers_count' => (int) $category->trainers_count,
            ])->values(),
            'trainers' => $trainers->map(fn (Trainer $trainer) => [
                'id' => $trainer->id,
                'name' => $trainer->name,
                'category' => $trainer->category?->name,
                'price_per_hour' => (float) ($trainer->category?->price_per_hour ?? 0),
                'experience_years' => $trainer->experience_years,
                'bio' => $trainer->bio,
            ])->values(),
            'stats' => [
                'trainers' => $trainers->count(),
                'types' => $groupTypes->count(),
                'hall_capacity' => (int) ($groupTypes->max('capacity') ?? 0),
                'horizon_days' => (int) config('booking.horizon_days', 30),
            ],
        ]);
    }
}
