<?php

namespace App\Enums;

enum DeliveryMethod: string
{
    case PICKUP = 'pickup';
    case COURIER = 'courier';

    public function label(): string
    {
        return match ($this) {
            self::PICKUP => 'Ambil di Tempat',
            self::COURIER => 'Diantar Kurir',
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
     * Daftar metode pembayaran yang didukung untuk metode pengiriman ini.
     *
     * @return array<int, PaymentMethod>
     */
    public function allowedPaymentMethods(): array
    {
        return PaymentMethod::forDeliveryMethod($this);
    }

    public function supportsPaymentMethod(PaymentMethod $paymentMethod): bool
    {
        return $paymentMethod->supportsDeliveryMethod($this);
    }
}
