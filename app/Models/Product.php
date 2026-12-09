<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * @property int $id
 * @property int $category_id
 * @property string $name
 * @property string $product_type
 * @property string|null $plant_size
 * @property string|null $growing_medium
 * @property string|null $care_guide
 * @property string $price
 * @property int $stock
 * @property string|null $description
 * @property string|null $image
 * @property bool $is_active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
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
])]
class Product extends Model
{
    use HasFactory;

    public const TYPE_BIBIT = 'bibit';
    public const TYPE_TANAMAN_JADI = 'tanaman_jadi';

    public const STOCK_IN_STOCK = 'in_stock';
    public const STOCK_LOW_STOCK = 'low_stock';
    public const STOCK_OUT_OF_STOCK = 'out_of_stock';

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'stock' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function getStockStatus(): string
    {
        if ($this->stock <= 0) {
            return self::STOCK_OUT_OF_STOCK;
        }

        if ($this->stock <= 5) {
            return self::STOCK_LOW_STOCK;
        }

        return self::STOCK_IN_STOCK;
    }

    public function isAvailable(int $qty = 1): bool
    {
        return $this->is_active && $this->stock >= $qty;
    }

    public function adjustStock(
        string $type,
        int $qty,
        ?int $userId = null,
        ?string $ref = null,
        ?string $notes = null,
    ): mixed {
        return DB::transaction(function () use ($type, $qty, $userId, $ref, $notes) {
            $before = $this->stock;
            $after = max(0, $before + $qty);

            $this->update(['stock' => $after]);

            $stockLogClass = \App\Models\StockLog::class;

            if (class_exists($stockLogClass)) {
                return $stockLogClass::create([
                    'product_id' => $this->id,
                    'user_id' => $userId,
                    'movement_type' => $type,
                    'quantity' => $qty,
                    'stock_before' => $before,
                    'stock_after' => $after,
                    'reference_number' => $ref,
                    'notes' => $notes,
                ]);
            }

            return null;
        });
    }

    public function deductStock(int $qty, string $orderNumber, ?int $userId = null): mixed
    {
        return $this->adjustStock(
            'out',
            -abs($qty),
            $userId,
            $orderNumber,
            "Pengurangan stok untuk pesanan {$orderNumber}",
        );
    }

    public function restoreStock(int $qty, string $orderNumber, ?int $userId = null): mixed
    {
        return $this->adjustStock(
            'in',
            abs($qty),
            $userId,
            $orderNumber,
            "Pengembalian stok dari pesanan {$orderNumber}",
        );
    }

    public function archive(): void
    {
        $this->update(['is_active' => false]);
    }

    public function scopeFilter(
        Builder $query,
        ?string $keyword = null,
        ?int $catId = null,
        ?string $type = null,
        ?float $minPrice = null,
        ?float $maxPrice = null,
        ?bool $inStock = null,
    ): Builder {
        return $query
            ->when($keyword, function (Builder $q) use ($keyword) {
                $q->where(function (Builder $sub) use ($keyword) {
                    $sub->where('name', 'like', "%{$keyword}%")
                        ->orWhere('description', 'like', "%{$keyword}%")
                        ->orWhere('growing_medium', 'like', "%{$keyword}%");
                });
            })
            ->when($catId, fn(Builder $q) => $q->where('category_id', $catId))
            ->when($type, fn(Builder $q) => $q->where('product_type', $type))
            ->when($minPrice !== null, fn(Builder $q) => $q->where('price', '>=', $minPrice))
            ->when($maxPrice !== null, fn(Builder $q) => $q->where('price', '<=', $maxPrice))
            ->when($inStock === true, fn(Builder $q) => $q->where('stock', '>', 0));
    }

    /**
     * @return Collection<int, Product>
     */
    public static function searchAndFilter(
        ?string $keyword = null,
        ?int $catId = null,
        ?string $type = null,
        ?float $minPrice = null,
        ?float $maxPrice = null,
        ?bool $inStock = null,
    ): Collection {
        return static::query()
            ->with('category')
            ->filter($keyword, $catId, $type, $minPrice, $maxPrice, $inStock)
            ->latest()
            ->get();
    }
}
