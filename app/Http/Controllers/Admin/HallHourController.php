<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HallHour;
use App\Services\ScheduleService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class HallHourController extends Controller
{
    public function index(): Response
    {
        $hours = HallHour::query()
            ->orderBy('weekday')
            ->orderBy('opens_at')
            ->get();

        return Inertia::render('Admin/Hours/Index', [
            'hours' => $hours->map(fn (HallHour $hour) => [
                'id' => $hour->id,
                'weekday' => $hour->weekday,
                'weekday_label' => $hour->weekdayLabel(),
                'opens_at' => substr($hour->opens_at, 0, 5),
                'closes_at' => substr($hour->closes_at, 0, 5),
                'is_active' => $hour->is_active,
            ]),
            'weekdays' => $this->weekdays(),
        ]);
    }

    public function store(Request $request, ScheduleService $schedule): RedirectResponse
    {
        $data = $this->validated($request);

        $this->guardOverlap($data);

        HallHour::create($data);
        $schedule->regenerateHallSlots();

        return back()->with('success', 'Рабочие часы добавлены, свободные слоты зала пересозданы.');
    }

    public function update(Request $request, HallHour $hallHour, ScheduleService $schedule): RedirectResponse
    {
        $data = $this->validated($request);

        $this->guardOverlap($data, $hallHour->id);

        $hallHour->update($data);
        $schedule->regenerateHallSlots();

        return back()->with('success', 'Рабочие часы обновлены.');
    }

    public function destroy(HallHour $hallHour, ScheduleService $schedule): RedirectResponse
    {
        $hallHour->delete();
        $schedule->regenerateHallSlots();

        return back()->with('success', 'Интервал удалён, свободные слоты пересозданы.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        $data = $request->validate([
            'weekday' => ['required', 'integer', 'between:1,7'],
            'opens_at' => ['required', 'date_format:H:i'],
            'closes_at' => ['required', 'date_format:H:i', 'after:opens_at'],
        ], [
            'closes_at.after' => 'Время закрытия должно быть позже времени открытия.',
        ]);

        return [
            'weekday' => $data['weekday'],
            'opens_at' => Carbon::parse($data['opens_at'])->format('H:i:s'),
            'closes_at' => Carbon::parse($data['closes_at'])->format('H:i:s'),
            'is_active' => $request->boolean('is_active', true),
        ];
    }

    private function guardOverlap(array $data, ?int $ignoreId = null): void
    {
        $exists = HallHour::query()
            ->where('weekday', $data['weekday'])
            ->where('opens_at', $data['opens_at'])
            ->when($ignoreId, fn ($query) => $query->whereKeyNot($ignoreId))
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'opens_at' => 'Для этого дня уже есть интервал с таким временем открытия.',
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
