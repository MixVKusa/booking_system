<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HallHour;
use App\Models\Trainer;
use App\Models\TrainerAvailability;
use App\Services\ScheduleService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class TrainerAvailabilityController extends Controller
{
    public function index(Request $request): Response
    {
        $trainers = Trainer::query()
            ->with('category')
            ->orderBy('name')
            ->get();

        $selected = $request->filled('trainer_id')
            ? $trainers->firstWhere('id', (int) $request->input('trainer_id'))
            : $trainers->first();

        $availabilities = $selected
            ? $selected->availabilities()->orderBy('weekday')->orderBy('starts_at')->get()
            : collect();

        return Inertia::render('Admin/Availability/Index', [
            'trainers' => $trainers->map(fn (Trainer $trainer) => [
                'id' => $trainer->id,
                'name' => $trainer->name,
                'category' => $trainer->category?->name,
            ]),
            'selectedTrainer' => $selected ? [
                'id' => $selected->id,
                'name' => $selected->name,
                'category' => $selected->category?->name,
            ] : null,
            'availabilities' => $availabilities->map(fn (TrainerAvailability $availability) => [
                'id' => $availability->id,
                'weekday' => $availability->weekday,
                'weekday_label' => $availability->weekdayLabel(),
                'starts_at' => substr($availability->starts_at, 0, 5),
                'ends_at' => substr($availability->ends_at, 0, 5),
            ]),
            'weekdays' => $this->weekdays(),
        ]);
    }

    public function store(Request $request, ScheduleService $schedule): RedirectResponse
    {
        $data = $this->validated($request);
        $trainer = Trainer::query()->findOrFail($data['trainer_id']);

        $this->guardOverlap($data);

        TrainerAvailability::create($data);
        $schedule->regenerateTrainerSlots($trainer);

        return back()->with('success', 'Время работы тренера добавлено, слоты пересозданы.');
    }

    public function update(Request $request, TrainerAvailability $availability, ScheduleService $schedule): RedirectResponse
    {
        $data = $this->validated($request);
        $trainer = Trainer::query()->findOrFail($data['trainer_id']);

        $this->guardOverlap($data, $availability->id);

        $availability->update($data);
        $schedule->regenerateTrainerSlots($trainer);

        return back()->with('success', 'Время работы тренера обновлено.');
    }

    public function destroy(TrainerAvailability $availability, ScheduleService $schedule): RedirectResponse
    {
        $trainer = $availability->trainer;
        $availability->delete();

        if ($trainer) {
            $schedule->regenerateTrainerSlots($trainer);
        }

        return back()->with('success', 'Интервал удалён.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        $data = $request->validate([
            'trainer_id' => ['required', 'integer', 'exists:trainers,id'],
            'weekday' => ['required', 'integer', 'between:1,7'],
            'starts_at' => ['required', 'date_format:H:i'],
            'ends_at' => ['required', 'date_format:H:i', 'after:starts_at'],
        ], [
            'ends_at.after' => 'Время окончания должно быть позже начала.',
        ]);

        return [
            'trainer_id' => $data['trainer_id'],
            'weekday' => $data['weekday'],
            'starts_at' => Carbon::parse($data['starts_at'])->format('H:i:s'),
            'ends_at' => Carbon::parse($data['ends_at'])->format('H:i:s'),
            'is_active' => $request->boolean('is_active', true),
        ];
    }

    private function guardOverlap(array $data, ?int $ignoreId = null): void
    {
        $exists = TrainerAvailability::query()
            ->where('trainer_id', $data['trainer_id'])
            ->where('weekday', $data['weekday'])
            ->where('starts_at', $data['starts_at'])
            ->when($ignoreId, fn ($query) => $query->whereKeyNot($ignoreId))
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'starts_at' => 'У тренера уже есть интервал с таким временем начала в этот день.',
            ]);
        }
    }

    /**
     * @return array<int, array{value: int, label: string}>
     */
    private function weekdays(): array
    {
        return collect(HallHour::WEEKDAYS)
            ->map(fn (string $label, int $value) => ['value' => $value, 'label' => $label])
            ->values()
            ->all();
    }
}
