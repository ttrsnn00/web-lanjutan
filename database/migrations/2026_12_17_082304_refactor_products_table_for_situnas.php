<?php

use App\Enums\ProductType;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Lepas unique index lama terlebih dahulu agar aman di SQLite maupun MySQL.
        $hasSkuUnique = Schema::hasColumn('products', 'sku')
            && Schema::hasIndex('products', ['sku'], 'unique');
        $hasBarcodeUnique = Schema::hasColumn('products', 'barcode')
            && Schema::hasIndex('products', ['barcode'], 'unique');

        if ($hasSkuUnique || $hasBarcodeUnique) {
            Schema::table('products', function (Blueprint $table) use ($hasSkuUnique, $hasBarcodeUnique): void {
                if ($hasSkuUnique) {
                    $table->dropUnique(['sku']);
                }
                if ($hasBarcodeUnique) {
                    $table->dropUnique(['barcode']);
                }
            });
        }

        // 2. Lepas foreign key unit_id sebelum menghapus kolomnya.
        $hasUnitForeign = collect(Schema::getForeignKeys('products'))
            ->contains(fn(array $fk): bool => in_array('unit_id', $fk['columns'] ?? [], true));

        if ($hasUnitForeign) {
            Schema::table('products', function (Blueprint $table): void {
                $table->dropForeign(['unit_id']);
            });
        }

        // 3. Hapus kolom struktur lama sesuai Opsi A (SiTunasMekar v3.0).
        $legacyColumns = array_values(array_filter([
            'sku',
            'barcode',
            'purchase_price',
            'selling_price',
            'stock_qty',
            'min_stock_alert',
            'unit_id',
        ], fn(string $column): bool => Schema::hasColumn('products', $column)));

        if ($legacyColumns !== []) {
            Schema::table('products', function (Blueprint $table) use ($legacyColumns): void {
                $table->dropColumn($legacyColumns);
            });
        }

        // 4. Tambahkan kolom baru sesuai Class Diagram v3.0.
        $hasNameIndex = Schema::hasIndex('products', ['name']);
        $hasProductType = Schema::hasColumn('products', 'product_type');
        $hasPlantSize = Schema::hasColumn('products', 'plant_size');
        $hasGrowingMedium = Schema::hasColumn('products', 'growing_medium');
        $hasCareGuide = Schema::hasColumn('products', 'care_guide');
        $hasPrice = Schema::hasColumn('products', 'price');
        $hasStock = Schema::hasColumn('products', 'stock');
        $hasLowStockThreshold = Schema::hasColumn('products', 'low_stock_threshold');
        $hasDescription = Schema::hasColumn('products', 'description');
        $hasImage = Schema::hasColumn('products', 'image');
        $hasIsActive = Schema::hasColumn('products', 'is_active');

        Schema::table('products', function (Blueprint $table) use (
            $hasNameIndex,
            $hasProductType,
            $hasPlantSize,
            $hasGrowingMedium,
            $hasCareGuide,
            $hasPrice,
            $hasStock,
            $hasLowStockThreshold,
            $hasDescription,
            $hasImage,
            $hasIsActive,
        ): void {
            if (! $hasNameIndex) {
                $table->index('name');
            }

            if (! $hasProductType) {
                $table->string('product_type', 50)
                    ->default(ProductType::TANAMAN_JADI->value)
                    ->index()
                    ->after('name');
            }

            if (! $hasPlantSize) {
                $table->string('plant_size', 100)
                    ->nullable()
                    ->after('product_type');
            }

            if (! $hasGrowingMedium) {
                $table->string('growing_medium', 150)
                    ->nullable()
                    ->after('plant_size');
            }

            if (! $hasCareGuide) {
                $table->text('care_guide')
                    ->nullable()
                    ->after('growing_medium');
            }

            if (! $hasPrice) {
                $table->decimal('price', 15, 2)
                    ->default(0)
                    ->after('care_guide');
            }

            if (! $hasStock) {
                $table->integer('stock')
                    ->default(0)
                    ->after('price');
            }

            if (! $hasLowStockThreshold) {
                $table->integer('low_stock_threshold')
                    ->default(5)
                    ->after('stock');
            }

            if (! $hasDescription) {
                $table->text('description')
                    ->nullable()
                    ->after('low_stock_threshold');
            }

            if (! $hasImage) {
                $table->string('image', 255)
                    ->nullable()
                    ->after('description');
            }

            if (! $hasIsActive) {
                $table->boolean('is_active')
                    ->default(true)
                    ->index()
                    ->after('image');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('products', 'product_type') && Schema::hasIndex('products', ['product_type'])) {
            Schema::table('products', function (Blueprint $table): void {
                $table->dropIndex(['product_type']);
            });
        }

        if (Schema::hasColumn('products', 'is_active') && Schema::hasIndex('products', ['is_active'])) {
            Schema::table('products', function (Blueprint $table): void {
                $table->dropIndex(['is_active']);
            });
        }

        if (Schema::hasColumn('products', 'name') && Schema::hasIndex('products', ['name'])) {
            Schema::table('products', function (Blueprint $table): void {
                $table->dropIndex(['name']);
            });
        }

        $newColumns = array_values(array_filter([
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
        ], fn(string $column): bool => Schema::hasColumn('products', $column)));

        if ($newColumns !== []) {
            Schema::table('products', function (Blueprint $table) use ($newColumns): void {
                $table->dropColumn($newColumns);
            });
        }

        Schema::table('products', function (Blueprint $table): void {
            if (! Schema::hasColumn('products', 'sku')) {
                $table->string('sku', 100)->nullable()->unique()->after('id');
            }
            if (! Schema::hasColumn('products', 'barcode')) {
                $table->string('barcode', 100)->nullable()->unique()->after('sku');
            }
            if (! Schema::hasColumn('products', 'purchase_price')) {
                $table->decimal('purchase_price', 15, 2)->default(0)->after('name');
            }
            if (! Schema::hasColumn('products', 'selling_price')) {
                $table->decimal('selling_price', 15, 2)->default(0)->after('purchase_price');
            }
            if (! Schema::hasColumn('products', 'stock_qty')) {
                $table->integer('stock_qty')->default(0)->after('selling_price');
            }
            if (! Schema::hasColumn('products', 'min_stock_alert')) {
                $table->integer('min_stock_alert')->default(0)->after('stock_qty');
            }
            if (! Schema::hasColumn('products', 'unit_id') && Schema::hasTable('units')) {
                $table->foreignId('unit_id')->nullable()->after('category_id')->constrained('units')->restrictOnDelete();
            }
        });
    }
};
