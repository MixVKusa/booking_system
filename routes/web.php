<?php

use App\Http\Controllers\Admin\BookingController as AdminBookingController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\HallHourController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\ScheduleController as AdminScheduleController;
use App\Http\Controllers\Admin\TrainerAvailabilityController;
use App\Http\Controllers\Admin\TrainerCategoryController;
use App\Http\Controllers\Admin\TrainerController as AdminTrainerController;
use App\Http\Controllers\Admin\TrainingTypeController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ScheduleController;
use App\Http\Controllers\TrainerDashboardController;
use App\Http\Controllers\TrainerDirectoryController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::get('/schedule', [ScheduleController::class, 'index'])->name('schedule.index');
Route::get('/trainers', [TrainerDirectoryController::class, 'index'])->name('trainers.index');
Route::get('/trainers/{trainer}', [TrainerDirectoryController::class, 'show'])->name('trainers.show');

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store']);
    Route::get('/register', [RegisteredUserController::class, 'create'])->name('register');
    Route::post('/register', [RegisteredUserController::class, 'store']);
});

Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])
    ->middleware('auth')
    ->name('logout');

Route::middleware('auth')->group(function () {
    Route::get('/bookings', [BookingController::class, 'index'])->name('bookings.index');
    Route::get('/bookings/create', [BookingController::class, 'create'])->name('bookings.create');
    Route::post('/bookings', [BookingController::class, 'store'])->name('bookings.store');
    Route::post('/bookings/{booking}/cancel', [BookingController::class, 'cancel'])->name('bookings.cancel');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::put('/profile/password', [ProfileController::class, 'updatePassword'])->name('profile.password');
});

Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', AdminDashboardController::class)->name('dashboard');

    Route::post('/schedule/regenerate', [AdminScheduleController::class, 'regenerate'])->name('schedule.regenerate');

    Route::resource('categories', TrainerCategoryController::class)->except('show');
    Route::resource('trainers', AdminTrainerController::class)->except('show');
    Route::resource('training-types', TrainingTypeController::class)
        ->parameters(['training-types' => 'trainingType'])
        ->except('show');
    Route::resource('products', ProductController::class)->except('show');

    Route::get('/hours', [HallHourController::class, 'index'])->name('hours.index');
    Route::post('/hours', [HallHourController::class, 'store'])->name('hours.store');
    Route::put('/hours/{hallHour}', [HallHourController::class, 'update'])->name('hours.update');
    Route::delete('/hours/{hallHour}', [HallHourController::class, 'destroy'])->name('hours.destroy');

    Route::get('/availability', [TrainerAvailabilityController::class, 'index'])->name('availability.index');
    Route::post('/availability', [TrainerAvailabilityController::class, 'store'])->name('availability.store');
    Route::put('/availability/{availability}', [TrainerAvailabilityController::class, 'update'])->name('availability.update');
    Route::delete('/availability/{availability}', [TrainerAvailabilityController::class, 'destroy'])->name('availability.destroy');

    Route::get('/bookings', [AdminBookingController::class, 'index'])->name('bookings.index');
    Route::post('/bookings/{booking}/cancel', [AdminBookingController::class, 'cancel'])->name('bookings.cancel');
});

Route::middleware(['auth', 'role:trainer'])->prefix('trainer')->name('trainer.')->group(function () {
    Route::get('/', [TrainerDashboardController::class, 'index'])->name('dashboard');
});
