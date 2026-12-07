<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\ScheduleService;
use Illuminate\Http\RedirectResponse;

class ScheduleController extends Controller
{
    public function regenerate(ScheduleService $schedule): RedirectResponse
    {
        $schedule->regenerateAll();

        return back()->with('success', 'Расписание зала и тренеров пересоздано на весь горизонт.');
    }
}
