<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TrainingType;
use App\Services\ScheduleService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class TrainingTypeController extends Controller
{
    public function index(): Response
    {
        $types = TrainingType::query()
            ->withCount('hallSlots')
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Admin/TrainingTypes/Index', [
            'types' => $types->map(fn (TrainingType $type) => [
                'id' => $type->id,
                'name' => $type->name,
                'slug' => $type->slug,
                'description' => $type->description,
                'price' => (float) $type->price,
                'capacity' => $type->capacity,
                'is_trainer_based' => $type->is_trainer_based,
                'is_active' => $type->is_active,
                'sort_order' => $type->sort_order,
                'hall_slots_count' => (int) $type->hall_slots_count,
            ]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/TrainingTypes/Form', [
            'type' => null,
        ]);
    }

    public function store(Request $request, ScheduleService $schedule): RedirectResponse
    {
        $data = $this->validated($request);

        TrainingType::create($data);
        $schedule->regenerateHallSlots();

        return redirect()->route('admin.training-types.index')->with('success', 'Вид тренировки создан, расписание обновлено.');
    }

    public function edit(TrainingType $trainingType): Response
    {
        return Inertia::render('Admin/TrainingTypes/Form', [
            'type' => [
                'id' => $trainingType->id,
                'name' => $trainingType->name,
                'slug' => $trainingType->slug,
                'description' => $trainingType->description,
                'price' => (float) $trainingType->price,
                'capacity' => $trainingType->capacity,
                'is_trainer_based' => $trainingType->is_trainer_based,
                'is_active' => $trainingType->is_active,
                'sort_order' => $trainingType->sort_order,
            ],
        ]);
    }

    public function update(Request $request, TrainingType $trainingType, ScheduleService $schedule): RedirectResponse
    {
        $trainingType->update($this->validated($request, $trainingType));
        $schedule->regenerateHallSlots();

        return redirect()->route('admin.training-types.index')->with('success', 'Вид тренировки обновлён.');
    }

    public function destroy(TrainingType $trainingType, ScheduleService $schedule): RedirectResponse
    {
        if ($trainingType->hallSlots()->whereHas('bookings')->exists()) {
            return back()->with('error', 'Нельзя удалить вид тренировки: на него уже есть бронирования.');
        }

        $trainingType->delete();
        $schedule->regenerateHallSlots();

        return back()->with('success', 'Вид тренировки удалён.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request, ?TrainingType $type = null): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['nullable', 'string', 'max:100', 'regex:/^[a-z0-9-]+$/'],
            'description' => ['nullable', 'string', 'max:1000'],
            'price' => ['required', 'numeric', 'min:0', 'max:100000'],
            'capacity' => ['required', 'integer', 'min:1', 'max:200'],
            'is_trainer_based' => ['boolean'],
            'is_active' => ['boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:1000'],
        ]);

        $isTrainerBased = $request->boolean('is_trainer_based');
        $baseSlug = $data['slug'] ?: Str::slug($data['name']);

        if ($baseSlug === '') {
            $baseSlug = 'training-'.Str::random(5);
        }

        $slug = $baseSlug;
        $index = 2;

        while (TrainingType::query()
            ->where('slug', $slug)
            ->when($type, fn ($query) => $query->whereKeyNot($type->id))
            ->exists()) {
            $slug = $baseSlug.'-'.$index;
            $index++;
        }

        return [
            'name' => $data['name'],
            'slug' => $slug,
            'description' => $data['description'] ?? null,
            'price' => $isTrainerBased ? 0 : $data['price'],
            'capacity' => $isTrainerBased ? 1 : $data['capacity'],
            'is_trainer_based' => $isTrainerBased,
            'is_active' => $request->boolean('is_active', true),
            'sort_order' => $data['sort_order'] ?? 0,
        ];
    }
}
