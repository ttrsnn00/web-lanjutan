<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->search;

        $users = User::query()
            ->when($search, function ($query) use ($search) {
                $query
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('users/index', [
            'users' => $users,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function create(Request $request)
    {
        abort_unless($request->user()?->isAdmin(), 403);

        return Inertia::render('users/create');
    }

    public function store(Request $request)
    {
        abort_unless($request->user()?->isAdmin(), 403);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:users,email'],
            'password' => ['required', 'min:8'],
            'role' => ['required', 'in:admin,manager,user,user-guest'],
            'phone' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['required', 'boolean'],
        ]);

        User::create($validated);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'User berhasil ditambahkan',
        ]);

        return redirect()->route('users.index');
    }

    public function edit(Request $request, User $user)
    {
        abort_unless($request->user()?->canManageMasterData(), 403);

        return Inertia::render('users/edit', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'phone' => $user->phone,
                'address' => $user->address,
                'is_active' => $user->is_active,
            ],
        ]);
    }

    public function update(Request $request, User $user)
    {
        abort_unless($request->user()?->canManageMasterData(), 403);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', Rule::unique('users', 'email')->ignore($user->id)],
            'password' => ['nullable', 'min:8'],
            'role' => ['required', 'in:admin,manager,user,user-guest'],
            'phone' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['required', 'boolean'],
        ]);

        if (empty($validated['password'])) {
            unset($validated['password']);
        }

        $user->update($validated);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'User berhasil diperbarui',
        ]);

        return redirect()->route('users.index');
    }

    public function destroy(Request $request, User $user)
    {
        abort_unless($request->user()?->canManageMasterData(), 403);
        abort_if($request->user()?->id === $user->id, 403, 'Tidak dapat menghapus akun sendiri.');

        $user->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'User berhasil dihapus',
        ]);

        return redirect()->route('users.index');
    }
}
