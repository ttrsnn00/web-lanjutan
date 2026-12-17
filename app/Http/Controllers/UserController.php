<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', User::class);

        $search = trim($request->string('search')->toString());
        $roleFilter = $request->string('role')->toString();
        $validRoleFilter = ($roleFilter !== '' && $roleFilter !== 'all' && UserRole::tryFrom($roleFilter) !== null)
            ? $roleFilter
            : 'all';

        $isActiveRaw = $request->query('is_active');
        $isActiveBoolean = match ($isActiveRaw) {
            '1', 'true', true => true,
            '0', 'false', false => false,
            default => null,
        };
        $isActiveFilter = $isActiveBoolean === null ? 'all' : ($isActiveBoolean ? '1' : '0');

        $currentUserId = $request->user()?->id;

        $users = User::query()
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $subQuery) use ($search): void {
                    $subQuery->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->when($validRoleFilter !== 'all', function (Builder $query) use ($validRoleFilter): void {
                $query->where('role', $validRoleFilter);
            })
            ->when($isActiveBoolean !== null, function (Builder $query) use ($isActiveBoolean): void {
                $query->where('is_active', $isActiveBoolean);
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('users/index', [
            'users' => $users->through(fn(User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'role_label' => $user->role->label(),
                'phone' => $user->phone,
                'is_active' => (bool) $user->is_active,
                'is_self' => $currentUserId !== null && $user->id === $currentUserId,
                'created_at' => $user->created_at?->toISOString(),
                's_url' => route('users.show', $user->id),
                'e_url' => route('users.edit', $user->id),
                'd_url' => route('users.destroy', $user->id),
            ]),
            'roleOptions' => UserRole::options(),
            'index_url' => route('users.index'),
            'c_url' => route('users.create'),
            'b_url' => route('users.bulk-delete'),
            'filters' => [
                'search' => $search,
                'role' => $validRoleFilter,
                'is_active' => $isActiveFilter,
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        Gate::authorize('create', User::class);

        return Inertia::render('users/create', [
            'roleOptions' => UserRole::options(),
            'index_url' => route('users.index'),
            'store_url' => route('users.store'),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', User::class);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', 'string', Rule::enum(UserRole::class)],
            'phone' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['sometimes', 'boolean'],
        ], $this->validationMessages());

        try {
            User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
                'role' => $validated['role'],
                'phone' => $validated['phone'] ?? null,
                'address' => $validated['address'] ?? null,
                'is_active' => array_key_exists('is_active', $validated)
                    ? (bool) $validated['is_active']
                    : true,
            ]);

            return redirect()
                ->route('users.index')
                ->with('success', 'User berhasil ditambahkan.');
        } catch (\Throwable $e) {
            Log::error('Gagal menambahkan user: ' . $e->getMessage());

            return back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat menyimpan data user.');
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, User $user): Response
    {
        Gate::authorize('view', $user);

        return Inertia::render('users/show', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'role_label' => $user->role->label(),
                'phone' => $user->phone,
                'address' => $user->address,
                'is_active' => (bool) $user->is_active,
                'is_self' => $request->user()?->id === $user->id,
                'email_verified_at' => $user->email_verified_at?->toISOString(),
                'created_at' => $user->created_at?->toISOString(),
                'updated_at' => $user->updated_at?->toISOString(),
            ],
            'index_url' => route('users.index'),
            'e_url' => route('users.edit', $user->id),
            'd_url' => route('users.destroy', $user->id),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(User $user): Response
    {
        Gate::authorize('update', $user);

        return Inertia::render('users/edit', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'phone' => $user->phone,
                'address' => $user->address,
                'is_active' => (bool) $user->is_active,
            ],
            'roleOptions' => UserRole::options(),
            'index_url' => route('users.index'),
            'show_url' => route('users.show', $user->id),
            'update_url' => route('users.update', $user->id),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, User $user): RedirectResponse
    {
        Gate::authorize('update', $user);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'password' => ['nullable', 'string', 'min:8'],
            'role' => ['required', 'string', Rule::enum(UserRole::class)],
            'phone' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['required', 'boolean'],
        ], $this->validationMessages());

        try {
            $updateData = [
                'name' => $validated['name'],
                'email' => $validated['email'],
                'role' => $validated['role'],
                'phone' => $validated['phone'] ?? null,
                'address' => $validated['address'] ?? null,
                'is_active' => (bool) $validated['is_active'],
            ];

            if (! empty($validated['password'])) {
                $updateData['password'] = $validated['password'];
            }

            $user->update($updateData);

            return redirect()
                ->route('users.index')
                ->with('success', 'Data user berhasil diperbarui.');
        } catch (\Throwable $e) {
            Log::error('Gagal memperbarui user: ' . $e->getMessage());

            return back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat memperbarui data user.');
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, User $user): RedirectResponse
    {
        Gate::authorize('delete', $user);

        if ($request->user()?->id === $user->id) {
            return redirect()
                ->route('users.index')
                ->with('error', 'Anda tidak dapat menghapus akun Anda sendiri.');
        }

        try {
            $user->delete();

            return redirect()
                ->route('users.index')
                ->with('success', 'User berhasil dihapus.');
        } catch (\Throwable $e) {
            Log::error('Gagal menghapus user: ' . $e->getMessage());

            return back()->with('error', 'Terjadi kesalahan saat menghapus data user.');
        }
    }

    /**
     * Remove multiple selected resources from storage.
     */
    public function bulkDelete(Request $request): RedirectResponse
    {
        Gate::authorize('bulkDelete', User::class);

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'distinct', 'exists:users,id'],
        ], [
            'ids.required' => 'Pilih minimal satu user untuk dihapus.',
            'ids.array' => 'Format daftar user tidak valid.',
            'ids.min' => 'Pilih minimal satu user untuk dihapus.',
            'ids.*.integer' => 'ID user harus berupa angka.',
            'ids.*.distinct' => 'Terdapat duplikasi ID user.',
            'ids.*.exists' => 'Salah satu user yang dipilih tidak ditemukan.',
        ]);

        $currentUserId = $request->user()?->id;
        $selectedIds = collect($validated['ids'])->map(fn(mixed $id): int => (int) $id);
        $idsToDelete = $selectedIds
            ->reject(fn(int $id): bool => $currentUserId !== null && $id === $currentUserId)
            ->values();

        if ($idsToDelete->isEmpty()) {
            return redirect()
                ->route('users.index')
                ->with('error', 'Anda tidak dapat menghapus akun Anda sendiri.');
        }

        try {
            $deletedCount = DB::transaction(function () use ($idsToDelete): int {
                return User::query()->whereIn('id', $idsToDelete)->delete();
            });

            $skippedSelf = $selectedIds->count() !== $idsToDelete->count();
            $message = $skippedSelf
                ? "{$deletedCount} user berhasil dihapus. Akun Anda sendiri dilewati dan tidak dihapus."
                : "{$deletedCount} user berhasil dihapus.";

            return redirect()
                ->route('users.index')
                ->with('success', $message);
        } catch (\Throwable $e) {
            Log::error('Gagal menghapus beberapa user: ' . $e->getMessage());

            return back()->with('error', 'Terjadi kesalahan saat menghapus data user terpilih.');
        }
    }

    /**
     * Pesan validasi berbahasa Indonesia untuk input form user.
     *
     * @return array<string, string>
     */
    private function validationMessages(): array
    {
        return [
            'name.required' => 'Nama lengkap wajib diisi.',
            'name.max' => 'Nama lengkap maksimal 255 karakter.',
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'email.max' => 'Email maksimal 255 karakter.',
            'email.unique' => 'Email sudah terdaftar.',
            'password.required' => 'Password wajib diisi.',
            'password.min' => 'Password minimal 8 karakter.',
            'role.required' => 'Role wajib dipilih.',
            'role.enum' => 'Role yang dipilih tidak valid.',
            'phone.max' => 'Nomor telepon maksimal 30 karakter.',
            'address.max' => 'Alamat maksimal 1000 karakter.',
            'is_active.required' => 'Status aktif wajib ditentukan.',
            'is_active.boolean' => 'Status aktif harus berupa boolean.',
        ];
    }
}
