<?php

use App\Enums\ProductType;
use App\Enums\StockStatus;
use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

// Hapus baris ini jika tests/Pest.php sudah memanggil RefreshDatabase untuk folder Feature.
uses(RefreshDatabase::class);

function makeProductAdmin(): User
{
    return User::factory()->create([
        'role' => UserRole::ADMIN,
        'is_active' => true,
    ]);
}

test('guest diarahkan ke halaman login saat mengakses modul products', function () {
    $product = Product::factory()->create();

    $this->get(route('products.index'))->assertRedirect(route('login'));
    $this->get(route('products.create'))->assertRedirect(route('login'));
    $this->get(route('products.show', $product))->assertRedirect(route('login'));
    $this->get(route('products.edit', $product))->assertRedirect(route('login'));
    $this->delete(route('products.bulk-delete'), ['ids' => [$product->id]])
        ->assertRedirect(route('login'));
});

test('non-admin ditolak mengakses seluruh endpoint crud products', function (UserRole $role) {
    $actor = User::factory()->create(['role' => $role, 'is_active' => true]);
    $product = Product::factory()->create();

    $this->actingAs($actor)->get(route('products.index'))->assertForbidden();
    $this->actingAs($actor)->get(route('products.create'))->assertForbidden();
    $this->actingAs($actor)->post(route('products.store'), [
        'category_id' => $product->category_id,
        'name' => 'Tanaman Ilegal',
        'product_type' => ProductType::BIBIT->value,
        'price' => 10000,
        'stock' => 5,
        'low_stock_threshold' => 2,
    ])->assertForbidden();
    $this->actingAs($actor)->get(route('products.show', $product))->assertForbidden();
    $this->actingAs($actor)->get(route('products.edit', $product))->assertForbidden();
    $this->actingAs($actor)->put(route('products.update', $product), [
        'category_id' => $product->category_id,
        'name' => 'Edit Ilegal',
        'product_type' => ProductType::BIBIT->value,
        'price' => 10000,
        'stock' => 5,
        'low_stock_threshold' => 2,
        'is_active' => true,
    ])->assertForbidden();
    $this->actingAs($actor)->delete(route('products.destroy', $product))->assertForbidden();
    $this->actingAs($actor)->delete(route('products.bulk-delete'), [
        'ids' => [$product->id],
    ])->assertForbidden();
})->with([
    'customer' => UserRole::CUSTOMER,
    'user-guest' => UserRole::USER_GUEST,
]);

test('status stok diturunkan secara otomatis dari stok dan batas stok menipis', function () {
    $available = Product::factory()->make(['stock' => 10, 'low_stock_threshold' => 5]);
    $low = Product::factory()->make(['stock' => 5, 'low_stock_threshold' => 5]);
    $out = Product::factory()->make(['stock' => 0, 'low_stock_threshold' => 5]);

    expect($available->stock_status)->toBe(StockStatus::TERSEDIA)
        ->and($low->stock_status)->toBe(StockStatus::STOK_MENIPIS)
        ->and($out->stock_status)->toBe(StockStatus::HABIS);
});

test('admin dapat menambahkan produk baru dengan upload foto dan field tambahan kosong', function () {
    Storage::fake('public');

    $admin = makeProductAdmin();
    $category = Category::factory()->create();
    $image = UploadedFile::fake()->image('monstera.jpg', 600, 600);

    $this->actingAs($admin)
        ->post(route('products.store'), [
            'category_id' => $category->id,
            'name' => 'Monstera Deliciosa',
            'product_type' => ProductType::TANAMAN_JADI->value,
            'plant_size' => '',
            'growing_medium' => '',
            'care_guide' => '',
            'price' => 125000,
            'stock' => 3,
            'low_stock_threshold' => 5,
            'description' => '',
            'image' => $image,
            'is_active' => true,
        ])
        ->assertRedirect(route('products.index'))
        ->assertSessionHas('success');

    $product = Product::where('name', 'Monstera Deliciosa')->firstOrFail();

    expect($product->category_id)->toBe($category->id)
        ->and($product->product_type)->toBe(ProductType::TANAMAN_JADI)
        ->and($product->plant_size)->toBeNull()
        ->and($product->growing_medium)->toBeNull()
        ->and($product->care_guide)->toBeNull()
        ->and($product->description)->toBeNull()
        ->and($product->stock_status)->toBe(StockStatus::STOK_MENIPIS)
        ->and($product->image)->not->toBeNull();

    Storage::disk('public')->assertExists($product->image);
});

test('admin dapat memfilter produk berdasarkan kategori, jenis, status stok, status aktif, dan pencarian', function () {
    $admin = makeProductAdmin();
    $categoryA = Category::factory()->create(['name' => 'Tanaman Hias']);
    $categoryB = Category::factory()->create(['name' => 'Bibit Buah']);

    $match = Product::factory()->create([
        'category_id' => $categoryA->id,
        'name' => 'Aglaonema Lipstik',
        'product_type' => ProductType::BIBIT,
        'stock' => 2,
        'low_stock_threshold' => 5,
        'is_active' => false,
    ]);

    Product::factory()->create([
        'category_id' => $categoryA->id,
        'name' => 'Aglaonema Sultan',
        'product_type' => ProductType::BIBIT,
        'stock' => 20,
        'low_stock_threshold' => 5,
        'is_active' => false,
    ]);

    Product::factory()->create([
        'category_id' => $categoryB->id,
        'name' => 'Aglaonema Mix',
        'product_type' => ProductType::TANAMAN_JADI,
        'stock' => 2,
        'low_stock_threshold' => 5,
        'is_active' => false,
    ]);

    $this->actingAs($admin)
        ->get(route('products.index', [
            'search' => 'Aglaonema',
            'category_id' => $categoryA->id,
            'product_type' => ProductType::BIBIT->value,
            'stock_status' => StockStatus::STOK_MENIPIS->value,
            'is_active' => '0',
        ]))
        ->assertOk()
        ->assertInertia(
            fn(Assert $page) => $page
                ->component('products/index')
                ->has('products.data', 1)
                ->where('products.data.0.id', $match->id)
                ->where('products.data.0.stock_status', StockStatus::STOK_MENIPIS->value)
                ->where('products.data.0.is_active', false)
        );
});

test('admin dapat mengganti lalu menghapus foto produk saat update', function () {
    Storage::fake('public');

    $admin = makeProductAdmin();
    $oldPath = UploadedFile::fake()->image('lama.jpg')->store('products', 'public');
    $product = Product::factory()->create([
        'image' => $oldPath,
    ]);

    $newImage = UploadedFile::fake()->image('baru.webp');

    $this->actingAs($admin)
        ->put(route('products.update', $product), [
            'category_id' => $product->category_id,
            'name' => 'Produk Diperbarui',
            'product_type' => $product->product_type->value,
            'price' => 50000,
            'stock' => 12,
            'low_stock_threshold' => 4,
            'image' => $newImage,
            'is_active' => true,
        ])
        ->assertRedirect(route('products.index'))
        ->assertSessionHas('success');

    $product->refresh();
    $replacedPath = $product->image;

    expect($replacedPath)->not->toBe($oldPath)
        ->and($product->name)->toBe('Produk Diperbarui')
        ->and($product->stock_status)->toBe(StockStatus::TERSEDIA);

    Storage::disk('public')->assertMissing($oldPath);
    Storage::disk('public')->assertExists($replacedPath);

    $this->actingAs($admin)
        ->put(route('products.update', $product), [
            'category_id' => $product->category_id,
            'name' => 'Produk Tanpa Foto',
            'product_type' => $product->product_type->value,
            'price' => 50000,
            'stock' => 12,
            'low_stock_threshold' => 4,
            'remove_image' => true,
            'is_active' => true,
        ])
        ->assertRedirect(route('products.index'))
        ->assertSessionHas('success');

    $product->refresh();

    expect($product->image)->toBeNull();
    Storage::disk('public')->assertMissing($replacedPath);
});

test('validasi store menolak jenis produk tidak valid, nilai negatif, dan file bukan gambar', function () {
    $admin = makeProductAdmin();
    $category = Category::factory()->create();

    $this->actingAs($admin)
        ->post(route('products.store'), [
            'category_id' => $category->id,
            'name' => 'Produk Salah',
            'product_type' => 'pupuk',
            'price' => -100,
            'stock' => -5,
            'low_stock_threshold' => -1,
            'image' => UploadedFile::fake()->create('dokumen.pdf', 100, 'application/pdf'),
        ])
        ->assertSessionHasErrors([
            'product_type',
            'price',
            'stock',
            'low_stock_threshold',
            'image',
        ]);
});

test('hapus satuan dan bulk delete menghapus produk beserta file fotonya', function () {
    Storage::fake('public');

    $admin = makeProductAdmin();
    $path1 = UploadedFile::fake()->image('p1.jpg')->store('products', 'public');
    $path2 = UploadedFile::fake()->image('p2.jpg')->store('products', 'public');
    $path3 = UploadedFile::fake()->image('p3.jpg')->store('products', 'public');

    $first = Product::factory()->create(['image' => $path1]);
    $second = Product::factory()->create(['image' => $path2]);
    $third = Product::factory()->create(['image' => $path3]);

    $this->actingAs($admin)
        ->delete(route('products.destroy', $first))
        ->assertRedirect(route('products.index'))
        ->assertSessionHas('success');

    $this->assertDatabaseMissing('products', ['id' => $first->id]);
    Storage::disk('public')->assertMissing($path1);

    $this->actingAs($admin)
        ->delete(route('products.bulk-delete'), [
            'ids' => [$second->id, $third->id],
        ])
        ->assertRedirect(route('products.index'))
        ->assertSessionHas('success');

    $this->assertDatabaseMissing('products', ['id' => $second->id]);
    $this->assertDatabaseMissing('products', ['id' => $third->id]);
    Storage::disk('public')->assertMissing($path2);
    Storage::disk('public')->assertMissing($path3);
});
