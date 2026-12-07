<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Trainer;
use App\Models\TrainerCategory;
use App\Models\User;
use App\Rules\EmailMask;
use App\Rules\PhoneMask;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class TrainerController extends Controller
{
    public function index(): Response
    {
        $trainers = Trainer::query()
            ->with(['category', 'user'])
            ->withCount('bookings')
            ->orderBy('name')
            ->get();

        return Inertia::render('Admin/Trainers/Index', [
            'trainers' => $trainers->map(fn (Trainer $trainer) => [
                'id' => $trainer->id,
                'name' => $trainer->name,
                'email' => $trainer->user?->email,
                'phone' => $trainer->phone,
                'category' => $trainer->category?->name,
                'experience_years' => $trainer->experience_years,
                'is_active' => $trainer->is_active,
                'bookings_count' => (int) $trainer->bookings_count,
            ]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Trainers/Form', [
            'trainer' => null,
            'categories' => $this->categories(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request, null);
        $isActive = $request->boolean('is_active', true);

        DB::transaction(function () use ($data, $isActive) {
            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'phone' => $data['phone'] ?? null,
                'password' => $data['password'],
                'role' => User::ROLE_TRAINER,
            ]);

            Trainer::create([
                'user_id' => $user->id,
                'trainer_category_id' => $data['trainer_category_id'],
                'name' => $data['name'],
                'phone' => $data['phone'] ?? null,
                'bio' => $data['bio'] ?? null,
                'experience_years' => $data['experience_years'] ?? 0,
                'is_active' => $isActive,
            ]);
        });

        return redirect()->route('admin.trainers.index')->with('success', 'Тренер и его аккаунт созданы.');
    }

    public function edit(Trainer $trainer): Response
    {
        $trainer->load(['user', 'category']);

        return Inertia::render('Admin/Trainers/Form', [
            'trainer' => [
                'id' => $trainer->id,
                'name' => $trainer->name,
                'email' => $trainer->user?->email,
                'phone' => $trainer->phone,
                'trainer_category_id' => $trainer->trainer_category_id,
                'bio' => $trainer->bio,
                'experience_years' => $trainer->experience_years,
                'is_active' => $trainer->is_active,
            ],
            'categories' => $this->categories(),
        ]);
    }

    public function update(Request $request, Trainer $trainer): RedirectResponse
    {
        $data = $this->validated($request, $trainer);
        $trainer->load('user');

        DB::transaction(function () use ($data, $trainer, $request) {
            $user = $trainer->user;

            if ($user) {
                $user->fill([
                    'name' => $data['name'],
                    'email' => $data['email'],
                    'phone' => $data['phone'] ?? null,
                ]);

                if (! empty($data['password'])) {
                    $user->password = $data['password'];
                }

                $user->save();
            }

            $trainer->update([
                'trainer_category_id' => $data['trainer_category_id'],
                'name' => $data['name'],
                'phone' => $data['phone'] ?? null,
                'bio' => $data['bio'] ?? null,
                'experience_years' => $data['experience_years'] ?? 0,
                'is_active' => $request->boolean('is_active'),
            ]);
        });

        return redirect()->route('admin.trainers.index')->with('success', 'Данные тренера обновлены.');
    }

    public function destroy(Trainer $trainer): RedirectResponse
    {
        if ($trainer->bookings()->exists()) {
            return back()->with('error', 'Нельзя удалить тренера: у него есть бронирования. Отключите его вместо удаления.');
        }

        DB::transaction(function () use ($trainer) {
            $user = $trainer->user;
            $trainer->delete();

            if ($user && $user->isTrainer()) {
                $user->delete();
            }
        });

        return back()->with('success', 'Тренер удалён.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request, ?Trainer $trainer): array
    {
        $userId = $trainer?->user_id;

        return $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'string', 'max:255', new EmailMask, 'unique:users,email'.($userId ? ','.$userId : '')],
            'password' => [$trainer ? 'nullable' : 'required', 'string', 'min:8'],
            'phone' => ['nullable', 'string', 'max:30', new PhoneMask],
            'trainer_category_id' => ['required', 'integer', 'exists:trainer_categories,id'],
            'bio' => ['nullable', 'string', 'max:2000'],
            'experience_years' => ['nullable', 'integer', 'min:0', 'max:60'],
        ]);
    }

    /**
     * @return \Illuminate\Support\Collection<int, array<string, mixed>>
     */
    private function categories()
    {
        return TrainerCategory::query()
            ->orderBy('sort_order')
            ->get()
            ->map(fn (TrainerCategory $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'price_per_hour' => (float) $category->price_per_hour,
            ]);
    }
}
