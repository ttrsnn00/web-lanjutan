<?php

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

// Hapus baris ini jika tests/Pest.php sudah memanggil RefreshDatabase untuk folder Feature.
uses(RefreshDatabase::class);

function makeAdmin(): User
{
    return User::factory()->create([
        'role' => UserRole::ADMIN,
        'is_active' => true,
    ]);
}

test('guest diarahkan ke halaman login saat mengakses modul users', function () {
    $target = User::factory()->create(['role' => UserRole::CUSTOMER]);

    $this->get(route('users.index'))->assertRedirect(route('login'));
    $this->get(route('users.create'))->assertRedirect(route('login'));
    $this->get(route('users.show', $target))->assertRedirect(route('login'));
    $this->get(route('users.edit', $target))->assertRedirect(route('login'));
    $this->delete(route('users.bulk-delete'), ['ids' => [$target->id]])
        ->assertRedirect(route('login'));
});

test('non-admin ditolak mengakses seluruh endpoint crud users', function (UserRole $role) {
    $actor = User::factory()->create(['role' => $role, 'is_active' => true]);
    $target = User::factory()->create(['role' => UserRole::CUSTOMER, 'is_active' => true]);

    $this->actingAs($actor)->get(route('users.index'))->assertForbidden();
    $this->actingAs($actor)->get(route('users.create'))->assertForbidden();
    $this->actingAs($actor)->post(route('users.store'), [
        'name' => 'Unauthorized User',
        'email' => 'unauth@situnas.test',
        'password' => 'password123',
        'role' => UserRole::CUSTOMER->value,
    ])->assertForbidden();
    $this->actingAs($actor)->get(route('users.show', $target))->assertForbidden();
    $this->actingAs($actor)->get(route('users.edit', $target))->assertForbidden();
    $this->actingAs($actor)->put(route('users.update', $target), [
        'name' => 'Updated Name',
        'email' => $target->email,
        'role' => UserRole::CUSTOMER->value,
        'is_active' => true,
    ])->assertForbidden();
    $this->actingAs($actor)->delete(route('users.destroy', $target))->assertForbidden();
    $this->actingAs($actor)->delete(route('users.bulk-delete'), [
        'ids' => [$target->id],
    ])->assertForbidden();
})->with([
    'customer' => UserRole::CUSTOMER,
    'user-guest' => UserRole::USER_GUEST,
]);

test('admin dapat melihat daftar user dengan pencarian, filter role, filter status, dan pagination', function () {
    $admin = makeAdmin();

    $match = User::factory()->create([
        'name' => 'Budi Tanaman',
        'email' => 'budi@situnas.test',
        'phone' => '081234567890',
        'role' => UserRole::USER_GUEST,
        'is_active' => false,
    ]);

    User::factory()->create([
        'name' => 'Sari Tanaman',
        'email' => 'sari@situnas.test',
        'role' => UserRole::CUSTOMER,
        'is_active' => false,
    ]);

    User::factory()->create([
        'name' => 'Andi Tanaman',
        'email' => 'andi@situnas.test',
        'role' => UserRole::USER_GUEST,
        'is_active' => true,
    ]);

    $this->actingAs($admin)
        ->get(route('users.index', [
            'search' => 'Tanaman',
            'role' => UserRole::USER_GUEST->value,
            'is_active' => '0',
        ]))
        ->assertOk()
        ->assertInertia(
            fn(Assert $page) => $page
                ->component('users/index')
                ->has('users.data', 1)
                ->where('users.data.0.id', $match->id)
                ->where('users.data.0.role', UserRole::USER_GUEST->value)
                ->where('users.data.0.role_label', 'User Guest')
                ->where('users.data.0.is_active', false)
                ->has('roleOptions', 3)
                ->where('filters.search', 'Tanaman')
                ->where('filters.role', UserRole::USER_GUEST->value)
                ->where('filters.is_active', '0')
        );
});

test('admin dapat menambahkan user baru termasuk role user-guest dengan field opsional kosong', function () {
    $admin = makeAdmin();

    $response = $this->actingAs($admin)->post(route('users.store'), [
        'name' => 'Tamu Kebun',
        'email' => 'tamu@situnas.test',
        'password' => 'rahasia123',
        'role' => UserRole::USER_GUEST->value,
        'phone' => '',
        'address' => '',
        'is_active' => false,
    ]);

    $response->assertRedirect(route('users.index'))
        ->assertSessionHas('success');

    $created = User::where('email', 'tamu@situnas.test')->firstOrFail();

    expect($created->role)->toBe(UserRole::USER_GUEST)
        ->and($created->phone)->toBeNull()
        ->and($created->address)->toBeNull()
        ->and($created->is_active)->toBeFalse()
        ->and(Hash::check('rahasia123', $created->password))->toBeTrue();
});

test('validasi store menolak email duplikat, role tidak valid, dan password pendek', function () {
    $admin = makeAdmin();
    User::factory()->create([
        'email' => 'duplikat@situnas.test',
        'role' => UserRole::CUSTOMER,
    ]);

    $this->actingAs($admin)
        ->post(route('users.store'), [
            'name' => '',
            'email' => 'duplikat@situnas.test',
            'password' => '123',
            'role' => 'super-admin',
        ])
        ->assertSessionHasErrors(['name', 'email', 'password', 'role']);
});

test('admin dapat membuka halaman detail user tanpa mengekspos atribut sensitif', function () {
    $admin = makeAdmin();
    $user = User::factory()->create([
        'role' => UserRole::CUSTOMER,
        'phone' => '081200001111',
        'address' => 'Jl. Melati No. 5',
        'is_active' => true,
    ]);

    $this->actingAs($admin)
        ->get(route('users.show', $user))
        ->assertOk()
        ->assertInertia(
            fn(Assert $page) => $page
                ->component('users/show')
                ->where('user.id', $user->id)
                ->where('user.phone', '081200001111')
                ->where('user.address', 'Jl. Melati No. 5')
                ->where('user.is_active', true)
                ->missing('user.password')
                ->missing('user.remember_token')
                ->missing('user.two_factor_secret')
        );
});

test('admin dapat memperbarui user tanpa mengubah password jika kosong', function () {
    $admin = makeAdmin();
    $user = User::factory()->create([
        'name' => 'Nama Lama',
        'email' => 'lama@situnas.test',
        'password' => 'password-lama',
        'role' => UserRole::CUSTOMER,
        'is_active' => true,
    ]);

    $this->actingAs($admin)
        ->put(route('users.update', $user), [
            'name' => 'Nama Baru',
            'email' => 'lama@situnas.test',
            'password' => '',
            'role' => UserRole::USER_GUEST->value,
            'phone' => '082233445566',
            'address' => 'Ciamis',
            'is_active' => false,
        ])
        ->assertRedirect(route('users.index'))
        ->assertSessionHas('success');

    $user->refresh();

    expect($user->name)->toBe('Nama Baru')
        ->and($user->role)->toBe(UserRole::USER_GUEST)
        ->and($user->phone)->toBe('082233445566')
        ->and($user->address)->toBe('Ciamis')
        ->and($user->is_active)->toBeFalse()
        ->and(Hash::check('password-lama', $user->password))->toBeTrue();
});

test('admin dapat menghapus user lain tetapi tidak dapat menghapus akun sendiri', function () {
    $admin = makeAdmin();
    $target = User::factory()->create(['role' => UserRole::CUSTOMER]);

    $this->actingAs($admin)
        ->delete(route('users.destroy', $target))
        ->assertRedirect(route('users.index'))
        ->assertSessionHas('success');

    $this->assertDatabaseMissing('users', ['id' => $target->id]);

    $this->actingAs($admin)
        ->delete(route('users.destroy', $admin))
        ->assertRedirect(route('users.index'))
        ->assertSessionHas('error');

    $this->assertDatabaseHas('users', ['id' => $admin->id]);
});

test('bulk delete menghapus user terpilih dan melewati akun admin yang sedang login', function () {
    $admin = makeAdmin();
    $first = User::factory()->create(['role' => UserRole::CUSTOMER]);
    $second = User::factory()->create(['role' => UserRole::USER_GUEST]);

    $this->actingAs($admin)
        ->delete(route('users.bulk-delete'), [
            'ids' => [$admin->id, $first->id, $second->id],
        ])
        ->assertRedirect(route('users.index'))
        ->assertSessionHas('success');

    $this->assertDatabaseMissing('users', ['id' => $first->id]);
    $this->assertDatabaseMissing('users', ['id' => $second->id]);
    $this->assertDatabaseHas('users', ['id' => $admin->id]);
});
