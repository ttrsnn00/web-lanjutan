<?php

namespace App\Enums;

enum PaymentMethod: string
{
    case TRANSFER_BANK = 'transfer_bank';
    case QRIS = 'qris';
    case COD = 'cod';

    public function label(): string
    {
        return match ($this) {
            self::TRANSFER_BANK => 'Transfer Bank',
            self::QRIS => 'QRIS',
            self::COD => 'COD (Bayar di Tempat)',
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
            fn(self $method): array => [
                'value' => $method->value,
                'label' => $method->label(),
            ],
            self::cases(),
        );
    }

    /**
     * Daftar metode pengiriman yang diizinkan untuk metode pembayaran ini.
     * COD hanya diizinkan untuk metode pengiriman PICKUP.
     *
     * @return array<int, DeliveryMethod>
     */
    public function allowedDeliveryMethods(): array
    {
        return match ($this) {
            self::TRANSFER_BANK, self::QRIS => [
                DeliveryMethod::PICKUP,
                DeliveryMethod::COURIER,
            ],
            self::COD => [
                DeliveryMethod::PICKUP,
            ],
        };
    }

    public function supportsDeliveryMethod(DeliveryMethod $deliveryMethod): bool
    {
        return in_array($deliveryMethod, $this->allowedDeliveryMethods(), true);
    }

    /**
     * Mengembalikan daftar metode pembayaran yang kompatibel dengan metode pengiriman tertentu.
     *
     * @return array<int, self>
     */
    public static function forDeliveryMethod(DeliveryMethod $deliveryMethod): array
    {
        return array_values(array_filter(
            self::cases(),
            fn(self $method): bool => $method->supportsDeliveryMethod($deliveryMethod),
        ));
    }

    /**
     * Opsi dropdown metode pembayaran sesuai metode pengiriman yang dipilih.
     *
     * @return array<int, array{value: string, label: string}>
     */
    public static function optionsForDeliveryMethod(DeliveryMethod $deliveryMethod): array
    {
        return array_map(
            fn(self $method): array => [
                'value' => $method->value,
                'label' => $method->label(),
            ],
            self::forDeliveryMethod($deliveryMethod),
        );
    }
}
