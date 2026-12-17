<?php

use App\Enums\ReportMetricCategory;
use App\Models\Product;
use App\Models\SalesSummaryReference;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;

test('guest diarahkan ke login di web dan ditolak 401 di api', function () {
    $reference = SalesSummaryReference::factory()->create();

    $this->get(route('sales-summary-references.index'))
        ->assertRedirect(route('login'));
    $this->get(route('sales-summary-references.create'))
        ->assertRedirect(route('login'));
    $this->post(route('sales-summary-references.store'), [])
        ->assertRedirect(route('login'));
    $this->get(route('sales-summary-references.show', $reference))
        ->assertRedirect(route('login'));
    $this->get(route('sales-summary-references.edit', $reference))
        ->assertRedirect(route('login'));
    $this->put(route('sales-summary-references.update', $reference), [])
        ->assertRedirect(route('login'));
    $this->delete(route('sales-summary-references.destroy', $reference))
        ->assertRedirect(route('login'));
    $this->delete(route('sales-summary-references.bulk-delete'), ['ids' => [$reference->id]])
        ->assertRedirect(route('login'));

    $this->getJson(route('api.sales-summary-references.index'))->assertUnauthorized();
    $this->getJson(route('api.sales-summary-references.metric-options'))->assertUnauthorized();
    $this->postJson(route('api.sales-summary-references.store'), [])->assertUnauthorized();
    $this->getJson(route('api.sales-summary-references.show', $reference))->assertUnauthorized();
    $this->putJson(route('api.sales-summary-references.update', $reference), [])->assertUnauthorized();
    $this->deleteJson(route('api.sales-summary-references.destroy', $reference))->assertUnauthorized();
    $this->deleteJson(route('api.sales-summary-references.bulk-delete'), ['ids' => [$reference->id]])->assertUnauthorized();
});

test('role selain admin dan manager ditolak mengakses web maupun api acuan laporan', function (string $role) {
    $user = User::factory()->create(['role' => $role]);
    $reference = SalesSummaryReference::factory()->create();

    $this->actingAs($user)
        ->get(route('sales-summary-references.index'))
        ->assertForbidden();
    $this->actingAs($user)
        ->get(route('sales-summary-references.create'))
        ->assertForbidden();
    $this->actingAs($user)
        ->post(route('sales-summary-references.store'), [
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-10',
            'metric_categories' => ['active_product_count'],
        ])
        ->assertForbidden();
    $this->actingAs($user)
        ->get(route('sales-summary-references.show', $reference))
        ->assertForbidden();
    $this->actingAs($user)
        ->get(route('sales-summary-references.edit', $reference))
        ->assertForbidden();
    $this->actingAs($user)
        ->put(route('sales-summary-references.update', $reference), [
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-10',
            'metric_categories' => ['active_product_count'],
        ])
        ->assertForbidden();
    $this->actingAs($user)
        ->delete(route('sales-summary-references.destroy', $reference))
        ->assertForbidden();
    $this->actingAs($user)
        ->delete(route('sales-summary-references.bulk-delete'), ['ids' => [$reference->id]])
        ->assertForbidden();

    Sanctum::actingAs($user);

    $this->getJson(route('api.sales-summary-references.index'))->assertForbidden();
    $this->getJson(route('api.sales-summary-references.metric-options'))->assertForbidden();
    $this->postJson(route('api.sales-summary-references.store'), [
        'start_date' => '2026-12-01',
        'end_date' => '2026-12-10',
        'metric_categories' => ['active_product_count'],
    ])->assertForbidden();
    $this->getJson(route('api.sales-summary-references.show', $reference))->assertForbidden();
    $this->putJson(route('api.sales-summary-references.update', $reference), [
        'start_date' => '2026-12-01',
        'end_date' => '2026-12-10',
        'metric_categories' => ['active_product_count'],
    ])->assertForbidden();
    $this->deleteJson(route('api.sales-summary-references.destroy', $reference))->assertForbidden();
    $this->deleteJson(route('api.sales-summary-references.bulk-delete'), ['ids' => [$reference->id]])->assertForbidden();
})->with([
    'customer' => 'customer',
    'user-guest' => 'user-guest',
]);

test('admin dan manager dapat menambahkan acuan laporan dengan label opsional maupun kosong', function (string $role) {
    $actor = User::factory()->create(['role' => $role]);

    $this->actingAs($actor)
        ->post(route('sales-summary-references.store'), [
            'label' => '  Ringkasan Desember  ',
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-31',
            'metric_categories' => [
                ReportMetricCategory::TOTAL_REVENUE->value,
                ReportMetricCategory::ACTIVE_PRODUCT_COUNT->value,
            ],
        ])
        ->assertRedirect(route('sales-summary-references.index'));

    $this->actingAs($actor)
        ->post(route('sales-summary-references.store'), [
            'label' => '   ',
            'start_date' => '2026-11-01',
            'end_date' => '2026-11-30',
            'metric_categories' => [
                ReportMetricCategory::COMPLETED_ORDER_COUNT->value,
            ],
        ])
        ->assertRedirect(route('sales-summary-references.index'));

    $withLabel = SalesSummaryReference::where('label', 'Ringkasan Desember')->first();
    $withoutLabel = SalesSummaryReference::whereNull('label')->first();

    expect($withLabel)->not->toBeNull()
        ->and($withLabel->start_date->toDateString())->toBe('2026-12-01')
        ->and($withLabel->end_date->toDateString())->toBe('2026-12-31')
        ->and($withLabel->metric_categories)->toBe(['total_revenue', 'active_product_count'])
        ->and($withoutLabel)->not->toBeNull()
        ->and($withoutLabel->metric_categories)->toBe(['completed_order_count']);
})->with([
    'admin' => 'admin',
    'manager' => 'manager',
]);

test('validasi menolak rentang tanggal terbalik serta metrik kosong, tidak valid, atau duplikat', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)
        ->post(route('sales-summary-references.store'), [
            'start_date' => '2026-12-20',
            'end_date' => '2026-12-10',
            'metric_categories' => [],
        ])
        ->assertSessionHasErrors(['end_date', 'metric_categories']);

    $this->actingAs($admin)
        ->post(route('sales-summary-references.store'), [
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-10',
            'metric_categories' => ['invalid_metric', 'active_product_count', 'active_product_count'],
        ])
        ->assertSessionHasErrors(['metric_categories.0', 'metric_categories.1']);
});

test('admin dapat memfilter daftar dan melihat perhitungan dinamis active product count di halaman detail', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    Product::factory()->count(3)->create(['is_active' => true]);
    Product::factory()->count(2)->create(['is_active' => false]);

    $target = SalesSummaryReference::factory()->create([
        'label' => 'Evaluasi Akhir Tahun',
        'start_date' => '2026-12-01',
        'end_date' => '2026-12-17',
        'metric_categories' => ['active_product_count', 'total_revenue'],
    ]);

    SalesSummaryReference::factory()->create([
        'label' => 'Arsip Oktober',
        'start_date' => '2026-10-01',
        'end_date' => '2026-10-31',
        'metric_categories' => ['pending_order_count'],
    ]);

    $this->actingAs($admin)
        ->get(route('sales-summary-references.index', [
            'search' => 'Evaluasi',
            'metric_category' => 'active_product_count',
            'start_date_from' => '2026-12-01',
            'end_date_to' => '2026-12-31',
        ]))
        ->assertOk()
        ->assertInertia(fn(Assert $page) => $page
            ->component('sales-summary-references/index')
            ->has('references.data', 1)
            ->where('references.data.0.id', $target->id)
            ->has('metricOptions', 4));

    $this->actingAs($admin)
        ->get(route('sales-summary-references.show', $target))
        ->assertOk()
        ->assertInertia(fn(Assert $page) => $page
            ->component('sales-summary-references/show')
            ->where('reference.id', $target->id)
            ->where('metrics.0.key', 'active_product_count')
            ->where('metrics.0.value', 3)
            ->where('metrics.0.is_available', true)
            ->where('metrics.1.key', 'total_revenue')
            ->where('metrics.1.value', null)
            ->where('metrics.1.is_available', false));
});

test('endpoint api json mendukung crud, metric options, filter, dan bulk delete', function () {
    $manager = User::factory()->create(['role' => 'manager']);
    Product::factory()->count(2)->create(['is_active' => true]);
    Product::factory()->create(['is_active' => false]);

    Sanctum::actingAs($manager);

    $this->getJson(route('api.sales-summary-references.metric-options'))
        ->assertOk()
        ->assertJsonCount(4, 'data');

    $createResponse = $this->postJson(route('api.sales-summary-references.store'), [
        'label' => 'Preset API',
        'start_date' => '2026-12-01',
        'end_date' => '2026-12-15',
        'metric_categories' => ['active_product_count', 'completed_order_count'],
    ]);

    $createResponse
        ->assertCreated()
        ->assertJsonPath('data.label', 'Preset API')
        ->assertJsonPath('data.metrics.0.value', 2)
        ->assertJsonPath('data.metrics.1.value', null);

    $createdId = (int) $createResponse->json('data.id');

    $this->getJson(route('api.sales-summary-references.index', ['search' => 'Preset API']))
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('meta_summary.active_product_count', 2);

    $this->putJson(route('api.sales-summary-references.update', $createdId), [
        'label' => 'Preset API Update',
        'start_date' => '2026-12-02',
        'end_date' => '2026-12-20',
        'metric_categories' => ['active_product_count'],
    ])
        ->assertOk()
        ->assertJsonPath('data.label', 'Preset API Update')
        ->assertJsonPath('data.start_date', '2026-12-02');

    $extra = SalesSummaryReference::factory()->create();

    $this->deleteJson(route('api.sales-summary-references.bulk-delete'), [
        'ids' => [$createdId, $extra->id],
    ])
        ->assertOk()
        ->assertJsonPath('deleted_count', 2);

    expect(SalesSummaryReference::count())->toBe(0);
});

test('hapus satuan dan bulk delete di web menghapus data acuan laporan', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $items = SalesSummaryReference::factory()->count(3)->create();

    $this->actingAs($admin)
        ->delete(route('sales-summary-references.destroy', $items[0]))
        ->assertRedirect(route('sales-summary-references.index'));

    $this->assertDatabaseMissing('sales_summary_references', ['id' => $items[0]->id]);

    $this->actingAs($admin)
        ->delete(route('sales-summary-references.bulk-delete'), [
            'ids' => [$items[1]->id, $items[2]->id],
        ])
        ->assertRedirect(route('sales-summary-references.index'));

    expect(SalesSummaryReference::count())->toBe(0);
});
