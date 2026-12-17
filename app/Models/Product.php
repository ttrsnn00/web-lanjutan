<?php

namespace App\Models;

use App\Enums\ProductType;
use App\Enums\StockStatus;
use Database\Factories\ProductFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

/**
 * @property int $id
 * @property int $category_id
 * @property string $name
 * @property ProductType $product_type
 * @property string|null $plant_size
 * @property string|null $growing_medium
 * @property string|null $care_guide
 * @property string $price
 * @property int $stock
 * @property int $low_stock_threshold
 * @property string|null $description
 * @property string|null $image
 * @property bool $is_active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Category $category
 * @property-read StockStatus $stock_status
 * @property-read string|null $image_url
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
    'low_stock_threshold',
    'description',
    'image',
    'is_active',
])]
class Product extends Model
{
    /** @use HasFactory<ProductFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'category_id' => 'integer',
            'product_type' => ProductType::class,
            'price' => 'decimal:2',
            'stock' => 'integer',
            'low_stock_threshold' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the category that owns the product.
     *
     * @return BelongsTo<Category, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Derive stock status from current stock and low-stock threshold.
     *
     * @return Attribute<StockStatus, never>
     */
    protected function stockStatus(): Attribute
    {
        return Attribute::make(
            get: fn(): StockStatus => StockStatus::fromStock(
                (int) $this->stock,
                (int) $this->low_stock_threshold,
            ),
        );
    }

    /**
     * Resolve public URL for the uploaded product image.
     *
     * @return Attribute<string|null, never>
     */
    protected function imageUrl(): Attribute
    {
        return Attribute::make(
            get: fn(): ?string => filled($this->image)
                ? Storage::disk('public')->url($this->image)
                : null,
        );
    }
}
