<?php

namespace App\Enums;

enum ReportMetricCategory: string
{
    case TOTAL_REVENUE = 'total_revenue';
    case COMPLETED_ORDER_COUNT = 'completed_order_count';
    case PENDING_ORDER_COUNT = 'pending_order_count';
    case ACTIVE_PRODUCT_COUNT = 'active_product_count';

    public function label(): string
    {
        return match ($this) {
            self::TOTAL_REVENUE => 'Total Pendapatan',
            self::COMPLETED_ORDER_COUNT => 'Jumlah Pesanan Selesai',
            self::PENDING_ORDER_COUNT => 'Jumlah Pesanan Menunggu',
            self::ACTIVE_PRODUCT_COUNT => 'Jumlah Produk Aktif',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::TOTAL_REVENUE => 'Akumulasi nominal penjualan dari pesanan selesai pada rentang tanggal terpilih.',
            self::COMPLETED_ORDER_COUNT => 'Total pesanan yang sudah berstatus selesai pada rentang tanggal terpilih.',
            self::PENDING_ORDER_COUNT => 'Total pesanan yang masih menunggu pembayaran atau verifikasi pada rentang tanggal terpilih.',
            self::ACTIVE_PRODUCT_COUNT => 'Jumlah produk yang saat ini berstatus aktif di katalog.',
        };
    }

    public function isDataAvailable(): bool
    {
        return $this === self::ACTIVE_PRODUCT_COUNT;
    }

    public function unavailableNote(): ?string
    {
        return $this->isDataAvailable()
            ? null
            : 'Menunggu modul transaksi pesanan (tabel orders) diimplementasikan.';
    }

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /**
     * @return array<int, array{value: string, label: string, description: string, is_available: bool}>
     */
    public static function options(): array
    {
        return array_map(
            fn(self $metric): array => [
                'value' => $metric->value,
                'label' => $metric->label(),
                'description' => $metric->description(),
                'is_available' => $metric->isDataAvailable(),
            ],
            self::cases(),
        );
    }
}
