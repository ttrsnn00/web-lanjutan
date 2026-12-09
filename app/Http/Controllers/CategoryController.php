<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CategoryController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->search;

        $categories = Category::query()
            ->withCount('products')
            ->when($search, function ($query) use ($search) {
                $query
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('categories/index', [
            'categories' => $categories,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function create(Request $request)
    {
        abort_unless($request->user()?->canManageMasterData(), 403);

        return Inertia::render('categories/create');
    }

    public function store(Request $request)
    {
        abort_unless($request->user()?->canManageMasterData(), 403);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        Category::createCategory(
            $validated['name'],
            $validated['description'] ?? null,
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Kategori berhasil ditambahkan',
        ]);

        return redirect()->route('categories.index');
    }

    public function edit(Request $request, Category $category)
    {
        abort_unless($request->user()?->canManageMasterData(), 403);

        return Inertia::render('categories/edit', [
            'category' => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
            ],
        ]);
    }

    public function update(Request $request, Category $category)
    {
        abort_unless($request->user()?->canManageMasterData(), 403);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $category->updateCategory(
            $validated['name'],
            $validated['description'] ?? null,
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Kategori berhasil diperbarui',
        ]);

        return redirect()->route('categories.index');
    }

    public function destroy(Request $request, Category $category)
    {
        abort_unless($request->user()?->canManageMasterData(), 403);

        if (! $category->deleteCategory()) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Kategori tidak dapat dihapus karena masih memiliki produk',
            ]);

            return redirect()->route('categories.index');
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Kategori berhasil dihapus',
        ]);

        return redirect()->route('categories.index');
    }
}
