<?php

namespace App\Http\Controllers;

use App\Enums\ProductType;
use App\Enums\StockStatus;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Product::class);

        $search = trim($request->string('search')->toString());

        $categoryRaw = $request->string('category_id')->toString();
        $validCategoryId = ($categoryRaw !== '' && $categoryRaw !== 'all' && ctype_digit($categoryRaw))
            ? (int) $categoryRaw
            : null;
        $categoryFilter = $validCategoryId !== null ? (string) $validCategoryId : 'all';

        $typeRaw = $request->string('product_type')->toString();
        $validProductType = ($typeRaw !== '' && $typeRaw !== 'all' && ProductType::tryFrom($typeRaw) !== null)
            ? $typeRaw
            : 'all';

        $stockStatusRaw = $request->string('stock_status')->toString();
        $validStockStatus = ($stockStatusRaw !== '' && $stockStatusRaw !== 'all' && StockStatus::tryFrom($stockStatusRaw) !== null)
            ? $stockStatusRaw
            : 'all';

        $isActiveRaw = $request->query('is_active');
        $isActiveBoolean = match ($isActiveRaw) {
            '1', 'true', true => true,
            '0', 'false', false => false,
            default => null,
        };
        $isActiveFilter = $isActiveBoolean === null ? 'all' : ($isActiveBoolean ? '1' : '0');

        $products = Product::query()
            ->with(['category:id,name'])
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $subQuery) use ($search): void {
                    $subQuery->where('name', 'like', "%{$search}%")
                        ->orWhere('plant_size', 'like', "%{$search}%")
                        ->orWhere('growing_medium', 'like', "%{$search}%")
                        ->orWhereHas('category', function (Builder $categoryQuery) use ($search): void {
                            $categoryQuery->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->when($validCategoryId !== null, function (Builder $query) use ($validCategoryId): void {
                $query->where('category_id', $validCategoryId);
            })
            ->when($validProductType !== 'all', function (Builder $query) use ($validProductType): void {
                $query->where('product_type', $validProductType);
            })
            ->when($validStockStatus !== 'all', function (Builder $query) use ($validStockStatus): void {
                match ($validStockStatus) {
                    StockStatus::HABIS->value => $query->where('stock', '<=', 0),
                    StockStatus::STOK_MENIPIS->value => $query
                        ->where('stock', '>', 0)
                        ->whereColumn('stock', '<=', 'low_stock_threshold'),
                    StockStatus::TERSEDIA->value => $query
                        ->where('stock', '>', 0)
                        ->whereColumn('stock', '>', 'low_stock_threshold'),
                    default => null,
                };
            })
            ->when($isActiveBoolean !== null, function (Builder $query) use ($isActiveBoolean): void {
                $query->where('is_active', $isActiveBoolean);
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('products/index', [
            'products' => $products->through(fn(Product $product): array => [
                'id' => $product->id,
                'category_id' => $product->category_id,
                'category_name' => $product->category?->name ?? '-',
                'name' => $product->name,
                'product_type' => $product->product_type->value,
                'product_type_label' => $product->product_type->label(),
                'plant_size' => $product->plant_size,
                'price' => (float) $product->price,
                'stock' => (int) $product->stock,
                'low_stock_threshold' => (int) $product->low_stock_threshold,
                'stock_status' => $product->stock_status->value,
                'stock_status_label' => $product->stock_status->label(),
                'image_url' => $product->image_url,
                'is_active' => (bool) $product->is_active,
                'created_at' => $product->created_at?->toISOString(),
                's_url' => route('products.show', $product->id),
                'e_url' => route('products.edit', $product->id),
                'd_url' => route('products.destroy', $product->id),
            ]),
            'categoryOptions' => Category::query()
                ->select(['id', 'name'])
                ->orderBy('name')
                ->get()
                ->map(fn(Category $category): array => [
                    'id' => $category->id,
                    'name' => $category->name,
                ])
                ->values(),
            'productTypeOptions' => ProductType::options(),
            'stockStatusOptions' => StockStatus::options(),
            'index_url' => route('products.index'),
            'c_url' => route('products.create'),
            'b_url' => route('products.bulk-delete'),
            'filters' => [
                'search' => $search,
                'category_id' => $categoryFilter,
                'product_type' => $validProductType,
                'stock_status' => $validStockStatus,
                'is_active' => $isActiveFilter,
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        Gate::authorize('create', Product::class);

        return Inertia::render('products/create', [
            'categoryOptions' => Category::query()
                ->select(['id', 'name'])
                ->orderBy('name')
                ->get()
                ->map(fn(Category $category): array => [
                    'id' => $category->id,
                    'name' => $category->name,
                ])
                ->values(),
            'productTypeOptions' => ProductType::options(),
            'index_url' => route('products.index'),
            'store_url' => route('products.store'),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', Product::class);

        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'product_type' => ['required', 'string', Rule::enum(ProductType::class)],
            'plant_size' => ['nullable', 'string', 'max:100'],
            'growing_medium' => ['nullable', 'string', 'max:150'],
            'care_guide' => ['nullable', 'string', 'max:5000'],
            'price' => ['required', 'numeric', 'min:0', 'max:9999999999999.99'],
            'stock' => ['required', 'integer', 'min:0'],
            'low_stock_threshold' => ['required', 'integer', 'min:0'],
            'description' => ['nullable', 'string', 'max:5000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'is_active' => ['sometimes', 'boolean'],
        ], $this->validationMessages());

        $storedImagePath = null;

        try {
            if ($request->hasFile('image')) {
                $storedImagePath = $request->file('image')->store('products', 'public');
            }

            Product::create([
                'category_id' => (int) $validated['category_id'],
                'name' => $validated['name'],
                'product_type' => $validated['product_type'],
                'plant_size' => filled($validated['plant_size'] ?? null) ? $validated['plant_size'] : null,
                'growing_medium' => filled($validated['growing_medium'] ?? null) ? $validated['growing_medium'] : null,
                'care_guide' => filled($validated['care_guide'] ?? null) ? $validated['care_guide'] : null,
                'price' => $validated['price'],
                'stock' => (int) $validated['stock'],
                'low_stock_threshold' => (int) $validated['low_stock_threshold'],
                'description' => filled($validated['description'] ?? null) ? $validated['description'] : null,
                'image' => $storedImagePath,
                'is_active' => array_key_exists('is_active', $validated)
                    ? (bool) $validated['is_active']
                    : true,
            ]);

            return redirect()
                ->route('products.index')
                ->with('success', 'Produk berhasil ditambahkan.');
        } catch (\Throwable $e) {
            if ($storedImagePath !== null) {
                Storage::disk('public')->delete($storedImagePath);
            }

            Log::error('Gagal menambahkan produk: ' . $e->getMessage());

            return back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat menyimpan data produk.');
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Product $product): Response
    {
        Gate::authorize('view', $product);

        $product->load(['category:id,name,slug']);

        return Inertia::render('products/show', [
            'product' => [
                'id' => $product->id,
                'category_id' => $product->category_id,
                'category_name' => $product->category?->name ?? '-',
                'category_url' => route('categories.show', $product->category_id),
                'name' => $product->name,
                'product_type' => $product->product_type->value,
                'product_type_label' => $product->product_type->label(),
                'plant_size' => $product->plant_size,
                'growing_medium' => $product->growing_medium,
                'care_guide' => $product->care_guide,
                'price' => (float) $product->price,
                'stock' => (int) $product->stock,
                'low_stock_threshold' => (int) $product->low_stock_threshold,
                'stock_status' => $product->stock_status->value,
                'stock_status_label' => $product->stock_status->label(),
                'description' => $product->description,
                'image_url' => $product->image_url,
                'is_active' => (bool) $product->is_active,
                'created_at' => $product->created_at?->toISOString(),
                'updated_at' => $product->updated_at?->toISOString(),
            ],
            'index_url' => route('products.index'),
            'e_url' => route('products.edit', $product->id),
            'd_url' => route('products.destroy', $product->id),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Product $product): Response
    {
        Gate::authorize('update', $product);

        return Inertia::render('products/edit', [
            'product' => [
                'id' => $product->id,
                'category_id' => $product->category_id,
                'name' => $product->name,
                'product_type' => $product->product_type->value,
                'plant_size' => $product->plant_size,
                'growing_medium' => $product->growing_medium,
                'care_guide' => $product->care_guide,
                'price' => (float) $product->price,
                'stock' => (int) $product->stock,
                'low_stock_threshold' => (int) $product->low_stock_threshold,
                'description' => $product->description,
                'image_url' => $product->image_url,
                'is_active' => (bool) $product->is_active,
            ],
            'categoryOptions' => Category::query()
                ->select(['id', 'name'])
                ->orderBy('name')
                ->get()
                ->map(fn(Category $category): array => [
                    'id' => $category->id,
                    'name' => $category->name,
                ])
                ->values(),
            'productTypeOptions' => ProductType::options(),
            'index_url' => route('products.index'),
            'show_url' => route('products.show', $product->id),
            'update_url' => route('products.update', $product->id),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Product $product): RedirectResponse
    {
        Gate::authorize('update', $product);

        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'product_type' => ['required', 'string', Rule::enum(ProductType::class)],
            'plant_size' => ['nullable', 'string', 'max:100'],
            'growing_medium' => ['nullable', 'string', 'max:150'],
            'care_guide' => ['nullable', 'string', 'max:5000'],
            'price' => ['required', 'numeric', 'min:0', 'max:9999999999999.99'],
            'stock' => ['required', 'integer', 'min:0'],
            'low_stock_threshold' => ['required', 'integer', 'min:0'],
            'description' => ['nullable', 'string', 'max:5000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_image' => ['sometimes', 'boolean'],
            'is_active' => ['required', 'boolean'],
        ], $this->validationMessages());

        $oldImagePath = $product->image;
        $newImagePath = null;
        $shouldRemoveOldImage = false;
        $imageToPersist = $oldImagePath;

        try {
            if ($request->hasFile('image')) {
                $newImagePath = $request->file('image')->store('products', 'public');
                $imageToPersist = $newImagePath;
                $shouldRemoveOldImage = filled($oldImagePath);
            } elseif ((bool) ($validated['remove_image'] ?? false)) {
                $imageToPersist = null;
                $shouldRemoveOldImage = filled($oldImagePath);
            }

            $product->update([
                'category_id' => (int) $validated['category_id'],
                'name' => $validated['name'],
                'product_type' => $validated['product_type'],
                'plant_size' => filled($validated['plant_size'] ?? null) ? $validated['plant_size'] : null,
                'growing_medium' => filled($validated['growing_medium'] ?? null) ? $validated['growing_medium'] : null,
                'care_guide' => filled($validated['care_guide'] ?? null) ? $validated['care_guide'] : null,
                'price' => $validated['price'],
                'stock' => (int) $validated['stock'],
                'low_stock_threshold' => (int) $validated['low_stock_threshold'],
                'description' => filled($validated['description'] ?? null) ? $validated['description'] : null,
                'image' => $imageToPersist,
                'is_active' => (bool) $validated['is_active'],
            ]);

            if ($shouldRemoveOldImage && $oldImagePath !== null) {
                Storage::disk('public')->delete($oldImagePath);
            }

            return redirect()
                ->route('products.index')
                ->with('success', 'Data produk berhasil diperbarui.');
        } catch (\Throwable $e) {
            if ($newImagePath !== null) {
                Storage::disk('public')->delete($newImagePath);
            }

            Log::error('Gagal memperbarui produk: ' . $e->getMessage());

            return back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat memperbarui data produk.');
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Product $product): RedirectResponse
    {
        Gate::authorize('delete', $product);

        $imagePath = $product->image;

        try {
            $product->delete();

            if (filled($imagePath)) {
                Storage::disk('public')->delete($imagePath);
            }

            return redirect()
                ->route('products.index')
                ->with('success', 'Produk berhasil dihapus.');
        } catch (\Throwable $e) {
            Log::error('Gagal menghapus produk: ' . $e->getMessage());

            return back()->with('error', 'Terjadi kesalahan saat menghapus data produk.');
        }
    }

    /**
     * Remove multiple selected resources from storage.
     */
    public function bulkDelete(Request $request): RedirectResponse
    {
        Gate::authorize('bulkDelete', Product::class);

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'distinct', 'exists:products,id'],
        ], [
            'ids.required' => 'Pilih minimal satu produk untuk dihapus.',
            'ids.array' => 'Format daftar produk tidak valid.',
            'ids.min' => 'Pilih minimal satu produk untuk dihapus.',
            'ids.*.integer' => 'ID produk harus berupa angka.',
            'ids.*.distinct' => 'Terdapat duplikasi ID produk.',
            'ids.*.exists' => 'Salah satu produk yang dipilih tidak ditemukan.',
        ]);

        try {
            $imagePaths = Product::query()
                ->whereIn('id', $validated['ids'])
                ->whereNotNull('image')
                ->pluck('image')
                ->all();

            $deletedCount = DB::transaction(function () use ($validated): int {
                return Product::query()->whereIn('id', $validated['ids'])->delete();
            });

            foreach ($imagePaths as $path) {
                if (filled($path)) {
                    Storage::disk('public')->delete($path);
                }
            }

            return redirect()
                ->route('products.index')
                ->with('success', "{$deletedCount} produk berhasil dihapus.");
        } catch (\Throwable $e) {
            Log::error('Gagal menghapus beberapa produk: ' . $e->getMessage());

            return back()->with('error', 'Terjadi kesalahan saat menghapus data produk terpilih.');
        }
    }

    /**
     * Pesan validasi berbahasa Indonesia untuk input form produk.
     *
     * @return array<string, string>
     */
    private function validationMessages(): array
    {
        return [
            'category_id.required' => 'Kategori wajib dipilih.',
            'category_id.integer' => 'Kategori tidak valid.',
            'category_id.exists' => 'Kategori yang dipilih tidak ditemukan.',
            'name.required' => 'Nama produk wajib diisi.',
            'name.max' => 'Nama produk maksimal 255 karakter.',
            'product_type.required' => 'Jenis produk wajib dipilih.',
            'product_type.enum' => 'Jenis produk yang dipilih tidak valid.',
            'plant_size.max' => 'Ukuran tanaman maksimal 100 karakter.',
            'growing_medium.max' => 'Media tanam maksimal 150 karakter.',
            'care_guide.max' => 'Panduan perawatan maksimal 5000 karakter.',
            'price.required' => 'Harga produk wajib diisi.',
            'price.numeric' => 'Harga produk harus berupa angka.',
            'price.min' => 'Harga produk tidak boleh negatif.',
            'price.max' => 'Harga produk melebihi batas maksimum.',
            'stock.required' => 'Stok wajib diisi.',
            'stock.integer' => 'Stok harus berupa bilangan bulat.',
            'stock.min' => 'Stok tidak boleh negatif.',
            'low_stock_threshold.required' => 'Batas stok menipis wajib diisi.',
            'low_stock_threshold.integer' => 'Batas stok menipis harus berupa bilangan bulat.',
            'low_stock_threshold.min' => 'Batas stok menipis tidak boleh negatif.',
            'description.max' => 'Deskripsi maksimal 5000 karakter.',
            'image.image' => 'File yang diunggah harus berupa gambar.',
            'image.mimes' => 'Format gambar harus JPG, JPEG, PNG, atau WEBP.',
            'image.max' => 'Ukuran gambar maksimal 2 MB.',
            'remove_image.boolean' => 'Opsi hapus gambar tidak valid.',
            'is_active.required' => 'Status aktif wajib ditentukan.',
            'is_active.boolean' => 'Status aktif harus berupa boolean.',
        ];
    }
}
