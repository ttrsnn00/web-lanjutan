<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->string('search')->toString() ?: null;
        $categoryId = $request->integer('category_id') ?: null;
        $productType = $request->string('product_type')->toString() ?: null;

        $products = Product::query()
            ->with('category:id,name')
            ->filter(
                keyword: $search,
                catId: $categoryId,
                type: $productType,
            )
            ->latest()
            ->paginate(10)
            ->withQueryString()
            ->through(fn(Product $product) => [
                'id' => $product->id,
                'category_id' => $product->category_id,
                'category' => $product->category,
                'name' => $product->name,
                'product_type' => $product->product_type,
                'plant_size' => $product->plant_size,
                'growing_medium' => $product->growing_medium,
                'price' => (float) $product->price,
                'stock' => $product->stock,
                'stock_status' => $product->getStockStatus(),
                'image_url' => $product->image ? Storage::url($product->image) : null,
                'is_active' => $product->is_active,
            ]);

        return Inertia::render('products/index', [
            'products' => $products,
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
            'filters' => [
                'search' => $search,
                'category_id' => $categoryId ? (string) $categoryId : '',
                'product_type' => $productType ?? '',
            ],
        ]);
    }

    public function create(Request $request)
    {
        abort_unless($request->user()?->canManageMasterData(), 403);

        return Inertia::render('products/create', [
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(Request $request)
    {
        abort_unless($request->user()?->canManageMasterData(), 403);

        $validated = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'product_type' => ['required', 'in:bibit,tanaman_jadi'],
            'plant_size' => ['nullable', 'string', 'max:100'],
            'growing_medium' => ['nullable', 'string', 'max:255'],
            'care_guide' => ['nullable', 'string', 'max:2000'],
            'price' => ['required', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'description' => ['nullable', 'string', 'max:2000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'is_active' => ['required', 'boolean'],
        ]);

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')->store('products', 'public');
        }

        Product::create($validated);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Produk berhasil ditambahkan',
        ]);

        return redirect()->route('products.index');
    }

    public function edit(Request $request, Product $product)
    {
        abort_unless($request->user()?->canManageMasterData(), 403);

        return Inertia::render('products/edit', [
            'product' => [
                'id' => $product->id,
                'category_id' => $product->category_id,
                'name' => $product->name,
                'product_type' => $product->product_type,
                'plant_size' => $product->plant_size,
                'growing_medium' => $product->growing_medium,
                'care_guide' => $product->care_guide,
                'price' => (float) $product->price,
                'stock' => $product->stock,
                'description' => $product->description,
                'image_url' => $product->image ? Storage::url($product->image) : null,
                'is_active' => $product->is_active,
            ],
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(Request $request, Product $product)
    {
        abort_unless($request->user()?->canManageMasterData(), 403);

        $validated = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'product_type' => ['required', 'in:bibit,tanaman_jadi'],
            'plant_size' => ['nullable', 'string', 'max:100'],
            'growing_medium' => ['nullable', 'string', 'max:255'],
            'care_guide' => ['nullable', 'string', 'max:2000'],
            'price' => ['required', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'description' => ['nullable', 'string', 'max:2000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'is_active' => ['required', 'boolean'],
        ]);

        if ($request->hasFile('image')) {
            if ($product->image) {
                Storage::disk('public')->delete($product->image);
            }
            $validated['image'] = $request->file('image')->store('products', 'public');
        } else {
            unset($validated['image']);
        }

        $product->update($validated);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Produk berhasil diperbarui',
        ]);

        return redirect()->route('products.index');
    }

    public function destroy(Request $request, Product $product)
    {
        abort_unless($request->user()?->canManageMasterData(), 403);

        if ($product->image) {
            Storage::disk('public')->delete($product->image);
        }

        $product->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Produk berhasil dihapus',
        ]);

        return redirect()->route('products.index');
    }
}
