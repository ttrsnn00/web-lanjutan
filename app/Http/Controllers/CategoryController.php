<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Category::class);

        $search = trim($request->string('search')->toString());

        $categories = Category::query()
            ->withCount('products')
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $subQuery) use ($search): void {
                    $subQuery->where('name', 'like', "%{$search}%")
                        ->orWhere('slug', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('categories/index', [
            'categories' => $categories->through(fn(Category $category): array => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
                'products_count' => (int) ($category->products_count ?? 0),
                'created_at' => $category->created_at?->toISOString(),
                's_url' => route('categories.show', $category->id),
                'e_url' => route('categories.edit', $category->id),
                'd_url' => route('categories.destroy', $category->id),
            ]),
            'index_url' => route('categories.index'),
            'c_url' => route('categories.create'),
            'b_url' => route('categories.bulk-delete'),
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        Gate::authorize('create', Category::class);

        return Inertia::render('categories/create', [
            'index_url' => route('categories.index'),
            'store_url' => route('categories.store'),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', Category::class);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:categories,name'],
            'description' => ['nullable', 'string', 'max:2000'],
        ], $this->validationMessages());

        try {
            Category::create([
                'name' => $validated['name'],
                'slug' => Category::generateUniqueSlug($validated['name']),
                'description' => filled($validated['description'] ?? null)
                    ? $validated['description']
                    : null,
            ]);

            return redirect()
                ->route('categories.index')
                ->with('success', 'Kategori berhasil ditambahkan.');
        } catch (\Throwable $e) {
            Log::error('Gagal menambahkan kategori: ' . $e->getMessage());

            return back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat menyimpan data kategori.');
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Category $category): Response
    {
        Gate::authorize('view', $category);

        $category->loadCount('products');

        $recentProducts = $category->products()
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn(Product $product): array => [
                'id' => $product->id,
                'name' => $product->name,
                'product_type' => $product->product_type->value,
                'product_type_label' => $product->product_type->label(),
                'price' => (float) $product->price,
                'stock' => (int) $product->stock,
                'stock_status' => $product->stock_status->value,
                'stock_status_label' => $product->stock_status->label(),
                'is_active' => (bool) $product->is_active,
                's_url' => route('products.show', $product->id),
            ])
            ->values();

        return Inertia::render('categories/show', [
            'category' => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
                'products_count' => (int) ($category->products_count ?? 0),
                'created_at' => $category->created_at?->toISOString(),
                'updated_at' => $category->updated_at?->toISOString(),
            ],
            'recentProducts' => $recentProducts,
            'index_url' => route('categories.index'),
            'e_url' => route('categories.edit', $category->id),
            'd_url' => route('categories.destroy', $category->id),
            'products_url' => route('products.index', ['category_id' => $category->id]),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Category $category): Response
    {
        Gate::authorize('update', $category);

        return Inertia::render('categories/edit', [
            'category' => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
            ],
            'index_url' => route('categories.index'),
            'show_url' => route('categories.show', $category->id),
            'update_url' => route('categories.update', $category->id),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Category $category): RedirectResponse
    {
        Gate::authorize('update', $category);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('categories', 'name')->ignore($category->id),
            ],
            'description' => ['nullable', 'string', 'max:2000'],
        ], $this->validationMessages());

        try {
            $slug = $validated['name'] === $category->name
                ? $category->slug
                : Category::generateUniqueSlug($validated['name'], $category->id);

            $category->update([
                'name' => $validated['name'],
                'slug' => $slug,
                'description' => filled($validated['description'] ?? null)
                    ? $validated['description']
                    : null,
            ]);

            return redirect()
                ->route('categories.index')
                ->with('success', 'Data kategori berhasil diperbarui.');
        } catch (\Throwable $e) {
            Log::error('Gagal memperbarui kategori: ' . $e->getMessage());

            return back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat memperbarui data kategori.');
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Category $category): RedirectResponse
    {
        Gate::authorize('delete', $category);

        if ($category->products()->exists()) {
            return redirect()
                ->route('categories.index')
                ->with('error', "Kategori \"{$category->name}\" tidak dapat dihapus karena masih digunakan oleh produk.");
        }

        try {
            $category->delete();

            return redirect()
                ->route('categories.index')
                ->with('success', 'Kategori berhasil dihapus.');
        } catch (QueryException $e) {
            Log::error('Gagal menghapus kategori (constraint): ' . $e->getMessage());

            return redirect()
                ->route('categories.index')
                ->with('error', "Kategori \"{$category->name}\" tidak dapat dihapus karena masih digunakan oleh produk.");
        } catch (\Throwable $e) {
            Log::error('Gagal menghapus kategori: ' . $e->getMessage());

            return back()->with('error', 'Terjadi kesalahan saat menghapus data kategori.');
        }
    }

    /**
     * Remove multiple selected resources from storage.
     */
    public function bulkDelete(Request $request): RedirectResponse
    {
        Gate::authorize('bulkDelete', Category::class);

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'distinct', 'exists:categories,id'],
        ], [
            'ids.required' => 'Pilih minimal satu kategori untuk dihapus.',
            'ids.array' => 'Format daftar kategori tidak valid.',
            'ids.min' => 'Pilih minimal satu kategori untuk dihapus.',
            'ids.*.integer' => 'ID kategori harus berupa angka.',
            'ids.*.distinct' => 'Terdapat duplikasi ID kategori.',
            'ids.*.exists' => 'Salah satu kategori yang dipilih tidak ditemukan.',
        ]);

        $categories = Category::query()
            ->withCount('products')
            ->whereIn('id', $validated['ids'])
            ->get();

        $deletableIds = $categories
            ->filter(fn(Category $category): bool => (int) ($category->products_count ?? 0) === 0)
            ->pluck('id')
            ->values();

        $blockedCount = $categories->count() - $deletableIds->count();

        if ($deletableIds->isEmpty()) {
            return redirect()
                ->route('categories.index')
                ->with('error', 'Tidak ada kategori yang dapat dihapus karena seluruh kategori terpilih masih digunakan oleh produk.');
        }

        try {
            $deletedCount = DB::transaction(function () use ($deletableIds): int {
                return Category::query()->whereIn('id', $deletableIds)->delete();
            });

            $message = $blockedCount > 0
                ? "{$deletedCount} kategori berhasil dihapus. {$blockedCount} kategori dilewati karena masih digunakan oleh produk."
                : "{$deletedCount} kategori berhasil dihapus.";

            return redirect()
                ->route('categories.index')
                ->with('success', $message);
        } catch (QueryException $e) {
            Log::error('Gagal menghapus beberapa kategori (constraint): ' . $e->getMessage());

            return redirect()
                ->route('categories.index')
                ->with('error', 'Sebagian kategori tidak dapat dihapus karena masih digunakan oleh produk.');
        } catch (\Throwable $e) {
            Log::error('Gagal menghapus beberapa kategori: ' . $e->getMessage());

            return back()->with('error', 'Terjadi kesalahan saat menghapus data kategori terpilih.');
        }
    }

    /**
     * Pesan validasi berbahasa Indonesia untuk input form kategori.
     *
     * @return array<string, string>
     */
    private function validationMessages(): array
    {
        return [
            'name.required' => 'Nama kategori wajib diisi.',
            'name.max' => 'Nama kategori maksimal 255 karakter.',
            'name.unique' => 'Nama kategori sudah terdaftar.',
            'description.max' => 'Deskripsi maksimal 2000 karakter.',
        ];
    }
}
