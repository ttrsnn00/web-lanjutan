<?php

namespace App\Policies;

use App\Models\SalesSummaryReference;
use App\Models\User;
use BackedEnum;

class SalesSummaryReferencePolicy
{
    public function viewAny(User $user): bool
    {
        return $this->canManage($user);
    }

    public function view(User $user, SalesSummaryReference $salesSummaryReference): bool
    {
        return $this->canManage($user);
    }

    public function create(User $user): bool
    {
        return $this->canManage($user);
    }

    public function update(User $user, SalesSummaryReference $salesSummaryReference): bool
    {
        return $this->canManage($user);
    }

    public function delete(User $user, SalesSummaryReference $salesSummaryReference): bool
    {
        return $this->canManage($user);
    }

    public function bulkDelete(User $user): bool
    {
        return $this->canManage($user);
    }

    /**
     * Mengizinkan role admin dan manager (kompatibel dengan cast BackedEnum maupun string).
     */
    private function canManage(User $user): bool
    {
        $role = $user->role;
        $roleValue = $role instanceof BackedEnum ? (string) $role->value : (string) $role;

        return in_array(strtolower($roleValue), ['admin', 'manager'], true);
    }
}
