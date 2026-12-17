<?php

use App\Enums\DeliveryMethod;
use App\Enums\OrderStatus;
use App\Enums\PaymentMethod;

test('delivery method memiliki nilai lowercase, label, dan options yang konsisten', function () {
    expect(DeliveryMethod::values())->toBe(['pickup', 'courier'])
        ->and(DeliveryMethod::PICKUP->label())->toBe('Ambil di Tempat')
        ->and(DeliveryMethod::COURIER->label())->toBe('Diantar Kurir')
        ->and(DeliveryMethod::options())->toBe([
            ['value' => 'pickup', 'label' => 'Ambil di Tempat'],
            ['value' => 'courier', 'label' => 'Diantar Kurir'],
        ]);
});

test('order status memiliki nilai lowercase dan label spesifik sesuai metode pengiriman', function () {
    expect(OrderStatus::values())->toBe([
        'menunggu_pembayaran',
        'menunggu_verifikasi',
        'diproses',
        'dikirim_siap_diambil',
        'selesai',
        'dibatalkan',
    ])
        ->and(OrderStatus::DIKIRIM_SIAP_DIAMBIL->label())->toBe('Dikirim / Siap Diambil')
        ->and(OrderStatus::DIKIRIM_SIAP_DIAMBIL->labelFor(DeliveryMethod::COURIER))->toBe('Dikirim')
        ->and(OrderStatus::DIKIRIM_SIAP_DIAMBIL->labelFor(DeliveryMethod::PICKUP))->toBe('Siap Diambil')
        ->and(OrderStatus::DIKIRIM_SIAP_DIAMBIL->labelFor(null))->toBe('Dikirim / Siap Diambil')
        ->and(OrderStatus::DIPROSES->labelFor(DeliveryMethod::COURIER))->toBe('Diproses');
});

test('order status options menyesuaikan label berdasarkan metode pengiriman', function () {
    $pickupOptions = OrderStatus::options(DeliveryMethod::PICKUP);
    $courierOptions = OrderStatus::options(DeliveryMethod::COURIER);

    expect($pickupOptions)->toHaveCount(6)
        ->and($pickupOptions[3])->toBe(['value' => 'dikirim_siap_diambil', 'label' => 'Siap Diambil'])
        ->and($courierOptions[3])->toBe(['value' => 'dikirim_siap_diambil', 'label' => 'Dikirim']);
});

test('order status menegakkan aturan perpindahan status dan status final', function () {
    expect(OrderStatus::MENUNGGU_PEMBAYARAN->canTransitionTo(OrderStatus::MENUNGGU_VERIFIKASI))->toBeTrue()
        ->and(OrderStatus::MENUNGGU_PEMBAYARAN->canTransitionTo(OrderStatus::DIPROSES))->toBeTrue()
        ->and(OrderStatus::MENUNGGU_PEMBAYARAN->canTransitionTo(OrderStatus::DIBATALKAN))->toBeTrue()
        ->and(OrderStatus::MENUNGGU_PEMBAYARAN->canTransitionTo(OrderStatus::SELESAI))->toBeFalse()
        ->and(OrderStatus::MENUNGGU_VERIFIKASI->canTransitionTo(OrderStatus::DIPROSES))->toBeTrue()
        ->and(OrderStatus::MENUNGGU_VERIFIKASI->canTransitionTo(OrderStatus::MENUNGGU_PEMBAYARAN))->toBeTrue()
        ->and(OrderStatus::MENUNGGU_VERIFIKASI->canTransitionTo(OrderStatus::DIBATALKAN))->toBeTrue()
        ->and(OrderStatus::MENUNGGU_VERIFIKASI->canTransitionTo(OrderStatus::SELESAI))->toBeFalse()
        ->and(OrderStatus::DIPROSES->canTransitionTo(OrderStatus::DIKIRIM_SIAP_DIAMBIL))->toBeTrue()
        ->and(OrderStatus::DIPROSES->canTransitionTo(OrderStatus::DIBATALKAN))->toBeTrue()
        ->and(OrderStatus::DIPROSES->canTransitionTo(OrderStatus::MENUNGGU_PEMBAYARAN))->toBeFalse()
        ->and(OrderStatus::DIPROSES->canTransitionTo(OrderStatus::MENUNGGU_VERIFIKASI))->toBeFalse()
        ->and(OrderStatus::DIKIRIM_SIAP_DIAMBIL->canTransitionTo(OrderStatus::SELESAI))->toBeTrue()
        ->and(OrderStatus::DIKIRIM_SIAP_DIAMBIL->canTransitionTo(OrderStatus::DIBATALKAN))->toBeTrue()
        ->and(OrderStatus::DIKIRIM_SIAP_DIAMBIL->canTransitionTo(OrderStatus::DIPROSES))->toBeFalse();

    // Status final tidak dapat berpindah ke status mana pun.
    foreach (OrderStatus::cases() as $target) {
        expect(OrderStatus::SELESAI->canTransitionTo($target))->toBeFalse()
            ->and(OrderStatus::DIBATALKAN->canTransitionTo($target))->toBeFalse();
    }

    // Tidak boleh transisi ke status yang sama.
    foreach (OrderStatus::cases() as $status) {
        expect($status->canTransitionTo($status))->toBeFalse();
    }

    expect(OrderStatus::SELESAI->isFinal())->toBeTrue()
        ->and(OrderStatus::DIBATALKAN->isFinal())->toBeTrue()
        ->and(OrderStatus::DIPROSES->isFinal())->toBeFalse()
        ->and(OrderStatus::DIPROSES->transitionOptions(DeliveryMethod::PICKUP))->toBe([
            ['value' => 'dikirim_siap_diambil', 'label' => 'Siap Diambil'],
            ['value' => 'dibatalkan', 'label' => 'Dibatalkan'],
        ]);
});

test('payment method memiliki nilai lowercase, label, dan membatasi cod khusus pickup', function () {
    expect(PaymentMethod::values())->toBe(['transfer_bank', 'qris', 'cod'])
        ->and(PaymentMethod::options())->toBe([
            ['value' => 'transfer_bank', 'label' => 'Transfer Bank'],
            ['value' => 'qris', 'label' => 'QRIS'],
            ['value' => 'cod', 'label' => 'COD (Bayar di Tempat)'],
        ])
        ->and(PaymentMethod::TRANSFER_BANK->supportsDeliveryMethod(DeliveryMethod::PICKUP))->toBeTrue()
        ->and(PaymentMethod::TRANSFER_BANK->supportsDeliveryMethod(DeliveryMethod::COURIER))->toBeTrue()
        ->and(PaymentMethod::QRIS->supportsDeliveryMethod(DeliveryMethod::PICKUP))->toBeTrue()
        ->and(PaymentMethod::QRIS->supportsDeliveryMethod(DeliveryMethod::COURIER))->toBeTrue()
        ->and(PaymentMethod::COD->supportsDeliveryMethod(DeliveryMethod::PICKUP))->toBeTrue()
        ->and(PaymentMethod::COD->supportsDeliveryMethod(DeliveryMethod::COURIER))->toBeFalse()
        ->and(PaymentMethod::COD->allowedDeliveryMethods())->toBe([DeliveryMethod::PICKUP]);
});

test('filter metode pembayaran berdasarkan metode pengiriman sinkron dua arah', function () {
    expect(PaymentMethod::forDeliveryMethod(DeliveryMethod::PICKUP))->toBe([
        PaymentMethod::TRANSFER_BANK,
        PaymentMethod::QRIS,
        PaymentMethod::COD,
    ])
        ->and(PaymentMethod::forDeliveryMethod(DeliveryMethod::COURIER))->toBe([
            PaymentMethod::TRANSFER_BANK,
            PaymentMethod::QRIS,
        ])
        ->and(PaymentMethod::optionsForDeliveryMethod(DeliveryMethod::COURIER))->toBe([
            ['value' => 'transfer_bank', 'label' => 'Transfer Bank'],
            ['value' => 'qris', 'label' => 'QRIS'],
        ])
        ->and(DeliveryMethod::PICKUP->allowedPaymentMethods())->toBe([
            PaymentMethod::TRANSFER_BANK,
            PaymentMethod::QRIS,
            PaymentMethod::COD,
        ])
        ->and(DeliveryMethod::COURIER->allowedPaymentMethods())->toBe([
            PaymentMethod::TRANSFER_BANK,
            PaymentMethod::QRIS,
        ])
        ->and(DeliveryMethod::COURIER->supportsPaymentMethod(PaymentMethod::COD))->toBeFalse()
        ->and(DeliveryMethod::PICKUP->supportsPaymentMethod(PaymentMethod::COD))->toBeTrue();
});
