<?php

namespace App\Enums;

enum StockStatus: string
{
    case TERSEDIA = 'tersedia';
    case STOK_MENIPIS = 'stok_menipis';
    case HABIS = 'habis';

    public function label(): string
    {
        return match ($this) {
            self::TERSEDIA => 'Tersedia',
            self::STOK_MENIPIS => 'Stok Menipis',
            self::HABIS => 'Habis',
        };
    }

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn(self $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            self::cases(),
        );
    }

    public static function fromStock(int $stock, int $lowStockThreshold): self
    {
        if ($stock <= 0) {
            return self::HABIS;
        }

        if ($stock <= $lowStockThreshold) {
            return self::STOK_MENIPIS;
        }

        return self::TERSEDIA;
    }
}
