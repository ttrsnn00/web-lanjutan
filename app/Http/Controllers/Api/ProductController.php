<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    /**
     * Daftar kolom yang diizinkan untuk pengurutan (sorting).
     *
     * @var array<int, string>
     */
    private const ALLOWED_SORT_COLUMNS = [
        'id',
        'category_id',
        'name',
        'product_type',
        'price',
        'stock',
        'is_active',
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
     * Menampilkan daftar Master Data Produk dengan pagination, filter, dan sorting.
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate($this->validationRules(requireKeyword: false));

        $perPage = (int) ($validated['per_page'] ?? self::DEFAULT_PER_PAGE);
        $paginator = $this->buildProductQuery($validated)->paginate($perPage);

        return response()->json([
            'message' => 'Data produk berhasil diambil',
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
     * Mencari Master Data Produk berdasarkan kata kunci (q).
     */
    public function search(Request $request): JsonResponse
    {
        $validated = $request->validate($this->validationRules(requireKeyword: true));

        $perPage = (int) ($validated['per_page'] ?? self::DEFAULT_PER_PAGE);
        $paginator = $this->buildProductQuery($validated)->paginate($perPage);

        return response()->json([
            'message' => 'Hasil pencarian produk berhasil diambil',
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
     * Aturan validasi parameter request untuk List dan Search Produk.
     *
     * @return array<string, mixed>
     */
    private function validationRules(bool $requireKeyword): array
    {
        return [
            'q' => $requireKeyword
                ? ['required', 'string', 'min:1', 'max:100']
                : ['nullable', 'string', 'max:100'],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:' . self::MAX_PER_PAGE],
            'sort_by' => ['nullable', 'string', Rule::in(self::ALLOWED_SORT_COLUMNS)],
            'sort_direction' => ['nullable', 'string', Rule::in(['asc', 'desc'])],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'product_type' => [
                'nullable',
                'string',
                Rule::in([Product::TYPE_BIBIT, Product::TYPE_TANAMAN_JADI]),
            ],
            'min_price' => ['nullable', 'numeric', 'min:0'],
            'max_price' => array_filter([
                'nullable',
                'numeric',
                'min:0',
                request()->filled('min_price') && is_numeric(request('min_price'))
                    ? 'gte:min_price'
                    : null,
            ]),
            'in_stock' => ['nullable', 'boolean'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }

    /**
     * Membangun query Eloquent yang aman untuk List dan Search Produk.
     *
     * @param array<string, mixed> $filters
     */
    private function buildProductQuery(array $filters): Builder
    {
        $sortBy = $filters['sort_by'] ?? 'created_at';
        $sortDirection = $filters['sort_direction'] ?? 'desc';

        $escapedKeyword = null;
        if (isset($filters['q']) && trim((string) $filters['q']) !== '') {
            $escapedKeyword = addcslashes(trim((string) $filters['q']), '%_\\');
        }

        $categoryId = isset($filters['category_id']) ? (int) $filters['category_id'] : null;
        $productType = $filters['product_type'] ?? null;
        $minPrice = isset($filters['min_price']) ? (float) $filters['min_price'] : null;
        $maxPrice = isset($filters['max_price']) ? (float) $filters['max_price'] : null;
        $inStock = array_key_exists('in_stock', $filters) && $filters['in_stock'] !== null
            ? filter_var($filters['in_stock'], FILTER_VALIDATE_BOOLEAN)
            : null;
        $isActive = array_key_exists('is_active', $filters) && $filters['is_active'] !== null
            ? filter_var($filters['is_active'], FILTER_VALIDATE_BOOLEAN)
            : null;

        return Product::query()
            ->select([
                'id',
                'category_id',
                'name',
                'product_type',
                'plant_size',
                'growing_medium',
                'care_guide',
                'price',
                'stock',
                'description',
                'image',
                'is_active',
                'created_at',
                'updated_at',
            ])
            ->with(['category:id,name,slug'])
            ->filter(
                keyword: $escapedKeyword,
                catId: $categoryId,
                type: $productType,
                minPrice: $minPrice,
                maxPrice: $maxPrice,
                inStock: $inStock === true ? true : null,
            )
            ->when($inStock === false, fn(Builder $q) => $q->where('stock', '<=', 0))
            ->when($isActive !== null, fn(Builder $q) => $q->where('is_active', $isActive))
            ->orderBy($sortBy, $sortDirection);
    }
}
