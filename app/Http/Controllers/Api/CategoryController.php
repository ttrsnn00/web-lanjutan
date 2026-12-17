<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    /**
     * Whitelist kolom yang diizinkan untuk sorting.
     */
    private const ALLOWED_SORT_COLUMNS = [
        'id',
        'name',
        'slug',
        'created_at',
        'updated_at',
    ];

    /**
     * Menampilkan daftar master data kategori dengan pagination & sorting.
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'sort_by' => ['sometimes', 'string', Rule::in(self::ALLOWED_SORT_COLUMNS)],
            'sort_direction' => ['sometimes', 'string', Rule::in(['asc', 'desc'])],
            'with_products_count' => ['sometimes', 'boolean'],
        ]);

        $perPage = (int) ($validated['per_page'] ?? 10);
        $sortBy = $validated['sort_by'] ?? 'name';
        $sortDirection = $validated['sort_direction'] ?? 'asc';

        $query = Category::query()
            ->select(['id', 'name', 'slug', 'description', 'created_at', 'updated_at']);

        if (! empty($validated['with_products_count'])) {
            $query->withCount('products');
        }

        $categories = $query
            ->orderBy($sortBy, $sortDirection)
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Data kategori berhasil diambil',
            'data' => $categories->items(),
            'meta' => [
                'current_page' => $categories->currentPage(),
                'per_page' => $categories->perPage(),
                'total' => $categories->total(),
                'last_page' => $categories->lastPage(),
            ],
        ]);
    }

    /**
     * Mencari master data kategori berdasarkan kata kunci pada kolom name atau slug.
     */
    public function search(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['required', 'string', 'min:1', 'max:100'],
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'sort_by' => ['sometimes', 'string', Rule::in(self::ALLOWED_SORT_COLUMNS)],
            'sort_direction' => ['sometimes', 'string', Rule::in(['asc', 'desc'])],
            'with_products_count' => ['sometimes', 'boolean'],
        ]);

        $keyword = trim($validated['q']);
        $perPage = (int) ($validated['per_page'] ?? 10);
        $sortBy = $validated['sort_by'] ?? 'name';
        $sortDirection = $validated['sort_direction'] ?? 'asc';

        // Escape karakter wildcard LIKE (% dan _) agar pencarian karakter spesial aman.
        $escapedKeyword = addcslashes($keyword, '%_\\');

        $query = Category::query()
            ->select(['id', 'name', 'slug', 'description', 'created_at', 'updated_at'])
            ->where(function (Builder $subQuery) use ($escapedKeyword): void {
                $subQuery->where('name', 'LIKE', '%' . $escapedKeyword . '%')
                    ->orWhere('slug', 'LIKE', '%' . $escapedKeyword . '%');
            });

        if (! empty($validated['with_products_count'])) {
            $query->withCount('products');
        }

        $categories = $query
            ->orderBy($sortBy, $sortDirection)
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => $categories->total() > 0
                ? 'Hasil pencarian kategori berhasil diambil'
                : 'Data kategori tidak ditemukan',
            'data' => $categories->items(),
            'meta' => [
                'current_page' => $categories->currentPage(),
                'per_page' => $categories->perPage(),
                'total' => $categories->total(),
                'last_page' => $categories->lastPage(),
            ],
        ]);
    }
}
