<?php

use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

// Hapus baris ini jika tests/Pest.php sudah memanggil RefreshDatabase untuk folder Feature.
uses(RefreshDatabase::class);

function makeCatalogAdmin(): User
{
    return User::factory()->create([
        'role' => UserRole::ADMIN,
        'is_active' => true,
    ]);
}

test('guest diarahkan ke halaman login saat mengakses modul categories', function () {
    $category = Category::factory()->create();

    $this->get(route('categories.index'))->assertRedirect(route('login'));
    $this->get(route('categories.create'))->assertRedirect(route('login'));
    $this->get(route('categories.show', $category))->assertRedirect(route('login'));
    $this->get(route('categories.edit', $category))->assertRedirect(route('login'));
    $this->delete(route('categories.bulk-delete'), ['ids' => [$category->id]])
        ->assertRedirect(route('login'));
});

test('non-admin ditolak mengakses seluruh endpoint crud categories', function (UserRole $role) {
    $actor = User::factory()->create(['role' => $role, 'is_active' => true]);
    $category = Category::factory()->create();

    $this->actingAs($actor)->get(route('categories.index'))->assertForbidden();
    $this->actingAs($actor)->get(route('categories.create'))->assertForbidden();
    $this->actingAs($actor)->post(route('categories.store'), [
        'name' => 'Tanaman Air',
    ])->assertForbidden();
    $this->actingAs($actor)->get(route('categories.show', $category))->assertForbidden();
    $this->actingAs($actor)->get(route('categories.edit', $category))->assertForbidden();
    $this->actingAs($actor)->put(route('categories.update', $category), [
        'name' => 'Nama Baru',
    ])->assertForbidden();
    $this->actingAs($actor)->delete(route('categories.destroy', $category))->assertForbidden();
    $this->actingAs($actor)->delete(route('categories.bulk-delete'), [
        'ids' => [$category->id],
    ])->assertForbidden();
})->with([
    'customer' => UserRole::CUSTOMER,
    'user-guest' => UserRole::USER_GUEST,
]);

test('admin dapat menambahkan kategori dengan slug otomatis dan deskripsi opsional', function () {
    $admin = makeCatalogAdmin();

    $this->actingAs($admin)
        ->post(route('categories.store'), [
            'name' => 'Tanaman Hias Daun',
            'description' => '',
        ])
        ->assertRedirect(route('categories.index'))
        ->assertSessionHas('success');

    $created = Category::where('name', 'Tanaman Hias Daun')->firstOrFail();

    expect($created->slug)->toBe('tanaman-hias-daun')
        ->and($created->description)->toBeNull();
});

test('slug otomatis menghindari duplikasi jika nama berbeda menghasilkan slug serupa', function () {
    $admin = makeCatalogAdmin();

    $this->actingAs($admin)->post(route('categories.store'), [
        'name' => 'Tanaman & Bibit',
    ]);

    $this->actingAs($admin)->post(route('categories.store'), [
        'name' => 'Tanaman Bibit',
    ]);

    $first = Category::where('name', 'Tanaman & Bibit')->firstOrFail();
    $second = Category::where('name', 'Tanaman Bibit')->firstOrFail();

    expect($first->slug)->toBe('tanaman-bibit')
        ->and($second->slug)->toBe('tanaman-bibit-2');
});

test('admin dapat melihat daftar, mencari, dan membuka detail kategori beserta produk terkait', function () {
    $admin = makeCatalogAdmin();
    $category = Category::factory()->create([
        'name' => 'Bibit Buah Tropis',
        'description' => 'Koleksi bibit buah unggul',
    ]);
    Product::factory()->create([
        'category_id' => $category->id,
        'name' => 'Bibit Mangga Harum Manis',
    ]);
    Category::factory()->create(['name' => 'Pupuk Organik']);

    $this->actingAs($admin)
        ->get(route('categories.index', ['search' => 'Tropis']))
        ->assertOk()
        ->assertInertia(
            fn(Assert $page) => $page
                ->component('categories/index')
                ->has('categories.data', 1)
                ->where('categories.data.0.id', $category->id)
                ->where('categories.data.0.slug', 'bibit-buah-tropis')
                ->where('categories.data.0.products_count', 1)
        );

    $this->actingAs($admin)
        ->get(route('categories.show', $category))
        ->assertOk()
        ->assertInertia(
            fn(Assert $page) => $page
                ->component('categories/show')
                ->where('category.products_count', 1)
                ->has('recentProducts', 1)
                ->where('recentProducts.0.name', 'Bibit Mangga Harum Manis')
        );
});

test('admin dapat memperbarui kategori dan slug ikut diperbarui otomatis', function () {
    $admin = makeCatalogAdmin();
    $category = Category::factory()->create([
        'name' => 'Kategori Lama',
        'slug' => 'kategori-lama',
    ]);

    $this->actingAs($admin)
        ->put(route('categories.update', $category), [
            'name' => 'Kategori Baru',
            'description' => 'Deskripsi baru',
        ])
        ->assertRedirect(route('categories.index'))
        ->assertSessionHas('success');

    $category->refresh();

    expect($category->name)->toBe('Kategori Baru')
        ->and($category->slug)->toBe('kategori-baru')
        ->and($category->description)->toBe('Deskripsi baru');
});

test('kategori yang masih memiliki produk ditolak saat dihapus satuan maupun massal', function () {
    $admin = makeCatalogAdmin();
    $usedCategory = Category::factory()->create(['name' => 'Dipakai Produk']);
    $emptyCategory = Category::factory()->create(['name' => 'Kosong']);
    Product::factory()->create(['category_id' => $usedCategory->id]);

    $this->actingAs($admin)
        ->delete(route('categories.destroy', $usedCategory))
        ->assertRedirect(route('categories.index'))
        ->assertSessionHas('error');

    $this->assertDatabaseHas('categories', ['id' => $usedCategory->id]);

    $this->actingAs($admin)
        ->delete(route('categories.bulk-delete'), [
            'ids' => [$usedCategory->id, $emptyCategory->id],
        ])
        ->assertRedirect(route('categories.index'))
        ->assertSessionHas('success');

    $this->assertDatabaseHas('categories', ['id' => $usedCategory->id]);
    $this->assertDatabaseMissing('categories', ['id' => $emptyCategory->id]);
});

test('validasi menolak nama kategori kosong atau duplikat', function () {
    $admin = makeCatalogAdmin();
    Category::factory()->create(['name' => 'Anggrek']);

    $this->actingAs($admin)
        ->post(route('categories.store'), ['name' => 'Anggrek'])
        ->assertSessionHasErrors(['name']);

    $this->actingAs($admin)
        ->post(route('categories.store'), ['name' => ''])
        ->assertSessionHasErrors(['name']);
});

test('api category mengembalikan field slug dan description', function () {
    Category::factory()->create([
        'name' => 'Tanaman Obat',
        'slug' => 'tanaman-obat',
        'description' => 'Koleksi toga',
    ]);

    $controller = app(\App\Http\Controllers\Api\CategoryController::class);

    $indexResponse = $controller->index(request());
    $indexPayload = $indexResponse->getData(true);

    expect($indexPayload['success'])->toBeTrue()
        ->and($indexPayload['data'][0]['slug'])->toBe('tanaman-obat')
        ->and($indexPayload['data'][0]['description'])->toBe('Koleksi toga');

    $searchRequest = \Illuminate\Http\Request::create('/api/categories/search', 'GET', ['q' => 'tanaman-obat']);
    $searchResponse = $controller->search($searchRequest);
    $searchPayload = $searchResponse->getData(true);

    expect($searchPayload['data'])->toHaveCount(1)
        ->and($searchPayload['data'][0]['slug'])->toBe('tanaman-obat');
});
