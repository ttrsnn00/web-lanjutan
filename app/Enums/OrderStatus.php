<?php

namespace App\Enums;

enum OrderStatus: string
{
    case MENUNGGU_PEMBAYARAN = 'menunggu_pembayaran';
    case MENUNGGU_VERIFIKASI = 'menunggu_verifikasi';
    case DIPROSES = 'diproses';
    case DIKIRIM_SIAP_DIAMBIL = 'dikirim_siap_diambil';
    case SELESAI = 'selesai';
    case DIBATALKAN = 'dibatalkan';

    public function label(): string
    {
        return match ($this) {
            self::MENUNGGU_PEMBAYARAN => 'Menunggu Pembayaran',
            self::MENUNGGU_VERIFIKASI => 'Menunggu Verifikasi',
            self::DIPROSES => 'Diproses',
            self::DIKIRIM_SIAP_DIAMBIL => 'Dikirim / Siap Diambil',
            self::SELESAI => 'Selesai',
            self::DIBATALKAN => 'Dibatalkan',
        };
    }

    /**
     * Mengembalikan label yang lebih spesifik berdasarkan metode pengiriman.
     */
    public function labelFor(?DeliveryMethod $deliveryMethod = null): string
    {
        if ($this === self::DIKIRIM_SIAP_DIAMBIL) {
            return match ($deliveryMethod) {
                DeliveryMethod::COURIER => 'Dikirim',
                DeliveryMethod::PICKUP => 'Siap Diambil',
                null => $this->label(),
            };
        }

        return $this->label();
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
    public static function options(?DeliveryMethod $deliveryMethod = null): array
    {
        return array_map(
            fn(self $status): array => [
                'value' => $status->value,
                'label' => $status->labelFor($deliveryMethod),
            ],
            self::cases(),
        );
    }

    /**
     * Daftar status berikutnya yang valid dari status saat ini.
     *
     * @return array<int, self>
     */
    public function allowedTransitions(): array
    {
        return match ($this) {
            self::MENUNGGU_PEMBAYARAN => [
                self::MENUNGGU_VERIFIKASI,
                self::DIPROSES,
                self::DIBATALKAN,
            ],
            self::MENUNGGU_VERIFIKASI => [
                self::DIPROSES,
                self::MENUNGGU_PEMBAYARAN,
                self::DIBATALKAN,
            ],
            self::DIPROSES => [
                self::DIKIRIM_SIAP_DIAMBIL,
                self::DIBATALKAN,
            ],
            self::DIKIRIM_SIAP_DIAMBIL => [
                self::SELESAI,
                self::DIBATALKAN,
            ],
            self::SELESAI, self::DIBATALKAN => [],
        };
    }

    public function canTransitionTo(self $target): bool
    {
        return in_array($target, $this->allowedTransitions(), true);
    }

    public function isFinal(): bool
    {
        return $this->allowedTransitions() === [];
    }

    /**
     * Opsi dropdown untuk perpindahan status yang valid dari status saat ini.
     *
     * @return array<int, array{value: string, label: string}>
     */
    public function transitionOptions(?DeliveryMethod $deliveryMethod = null): array
    {
        return array_map(
            fn(self $status): array => [
                'value' => $status->value,
                'label' => $status->labelFor($deliveryMethod),
            ],
            $this->allowedTransitions(),
        );
    }
}
