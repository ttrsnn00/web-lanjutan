<?php

namespace App\Enums;

enum ProductType: string
{
    case BIBIT = 'bibit';
    case TANAMAN_JADI = 'tanaman_jadi';

    public function label(): string
    {
        return match ($this) {
            self::BIBIT => 'Bibit',
            self::TANAMAN_JADI => 'Tanaman Jadi',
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
            fn(self $type): array => [
                'value' => $type->value,
                'label' => $type->label(),
            ],
            self::cases(),
        );
    }
}
