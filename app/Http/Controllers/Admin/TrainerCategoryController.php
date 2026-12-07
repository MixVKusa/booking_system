<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TrainerCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TrainerCategoryController extends Controller
{
    public function index(): Response
    {
        $categories = TrainerCategory::query()
            ->withCount('trainers')
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Admin/Categories/Index', [
            'categories' => $categories->map(fn (TrainerCategory $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'description' => $category->description,
                'price_per_hour' => (float) $category->price_per_hour,
                'sort_order' => $category->sort_order,
                'trainers_count' => (int) $category->trainers_count,
            ]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Categories/Form', [
            'category' => null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        TrainerCategory::create($this->validated($request));

        return redirect()->route('admin.categories.index')->with('success', 'Категория тренеров создана.');
    }

    public function edit(TrainerCategory $category): Response
    {
        return Inertia::render('Admin/Categories/Form', [
            'category' => [
                'id' => $category->id,
                'name' => $category->name,
                'description' => $category->description,
                'price_per_hour' => (float) $category->price_per_hour,
                'sort_order' => $category->sort_order,
            ],
        ]);
    }

    public function update(Request $request, TrainerCategory $category): RedirectResponse
    {
        $category->update($this->validated($request));

        return redirect()->route('admin.categories.index')->with('success', 'Категория обновлена.');
    }

    public function destroy(TrainerCategory $category): RedirectResponse
    {
        if ($category->trainers()->exists()) {
            return back()->with('error', 'Нельзя удалить категорию, пока к ней привязаны тренеры.');
        }

        $category->delete();

        return back()->with('success', 'Категория удалена.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:1000'],
            'price_per_hour' => ['required', 'numeric', 'min:0', 'max:100000'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:1000'],
        ]);
    }
}
