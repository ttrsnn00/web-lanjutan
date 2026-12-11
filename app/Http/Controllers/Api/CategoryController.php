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
     * Daftar kolom yang diizinkan untuk pengurutan (sorting).
     *
     * @var array<int, string>
     */
    private const ALLOWED_SORT_COLUMNS = [
        'id',
        'name',
        'slug',
        'created_at',
        'updated_at',
    ];

    /**
     * Batas maksimal jumlah item per halaman.
     */
    private const MAX_PER_PAGE = 100;

    /**
     * Jumlah default item per halaman.
     */
    private const DEFAULT_PER_PAGE = 15;

    /**
     * Menampilkan daftar Master Data Kategori dengan pagination, filter, dan sorting.
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:' . self::MAX_PER_PAGE],
            'sort_by' => ['nullable', 'string', Rule::in(self::ALLOWED_SORT_COLUMNS)],
            'sort_direction' => ['nullable', 'string', Rule::in(['asc', 'desc'])],
            'slug' => ['nullable', 'string', 'max:255'],
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        $perPage = (int) ($validated['per_page'] ?? self::DEFAULT_PER_PAGE);
        $paginator = $this->buildCategoryQuery($validated)->paginate($perPage);

        return response()->json([
            'message' => 'Data kategori berhasil diambil',
            'data' => $paginator->items(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ]);
    }

    /**
     * Mencari Master Data Kategori berdasarkan kata kunci (q).
     */
    public function search(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['required', 'string', 'min:1', 'max:100'],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:' . self::MAX_PER_PAGE],
            'sort_by' => ['nullable', 'string', Rule::in(self::ALLOWED_SORT_COLUMNS)],
            'sort_direction' => ['nullable', 'string', Rule::in(['asc', 'desc'])],
            'slug' => ['nullable', 'string', 'max:255'],
        ]);

        $perPage = (int) ($validated['per_page'] ?? self::DEFAULT_PER_PAGE);
        $paginator = $this->buildCategoryQuery($validated)->paginate($perPage);

        return response()->json([
            'message' => 'Hasil pencarian kategori berhasil diambil',
            'data' => $paginator->items(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ]);
    }

    /**
     * Membangun query Eloquent yang aman untuk List dan Search Kategori.
     *
     * @param array<string, mixed> $filters
     */
    private function buildCategoryQuery(array $filters): Builder
    {
        $sortBy = $filters['sort_by'] ?? 'name';
        $sortDirection = $filters['sort_direction'] ?? 'asc';

        $query = Category::query()
            ->select([
                'id',
                'name',
                'slug',
                'description',
                'created_at',
                'updated_at',
            ]);

        if (! empty($filters['slug'])) {
            $query->where('slug', trim((string) $filters['slug']));
        }

        if (isset($filters['q']) && trim((string) $filters['q']) !== '') {
            $rawKeyword = trim((string) $filters['q']);
            $escapedKeyword = addcslashes($rawKeyword, '%_\\');
            $likePattern = "%{$escapedKeyword}%";

            $query->where(function (Builder $subQuery) use ($rawKeyword, $likePattern): void {
                $subQuery->where('name', 'like', $likePattern)
                    ->orWhere('slug', '=', $rawKeyword)
                    ->orWhere('slug', 'like', $likePattern)
                    ->orWhere('description', 'like', $likePattern);
            });
        }

        return $query->orderBy($sortBy, $sortDirection);
    }
}
