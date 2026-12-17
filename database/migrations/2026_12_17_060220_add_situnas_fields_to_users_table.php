<?php

use App\Enums\UserRole;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $hasRole = Schema::hasColumn('users', 'role');
        $hasPhone = Schema::hasColumn('users', 'phone');
        $hasAddress = Schema::hasColumn('users', 'address');
        $hasIsActive = Schema::hasColumn('users', 'is_active');

        if ($hasRole) {
            Schema::table('users', function (Blueprint $table): void {
                $table->string('role', 50)
                    ->default(UserRole::CUSTOMER->value)
                    ->change();
            });
        }

        $hasRoleIndex = $hasRole && Schema::hasIndex('users', ['role']);

        Schema::table('users', function (Blueprint $table) use (
            $hasRole,
            $hasPhone,
            $hasAddress,
            $hasIsActive,
            $hasRoleIndex,
        ): void {
            if (! $hasRole) {
                $table->string('role', 50)
                    ->default(UserRole::CUSTOMER->value)
                    ->index()
                    ->after('password');
            } elseif (! $hasRoleIndex) {
                $table->index('role');
            }

            if (! $hasPhone) {
                $table->string('phone', 30)
                    ->nullable()
                    ->after('role');
            }

            if (! $hasAddress) {
                $table->text('address')
                    ->nullable()
                    ->after('phone');
            }

            if (! $hasIsActive) {
                $table->boolean('is_active')
                    ->default(true)
                    ->index()
                    ->after('address');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $columnsToDrop = [];

        if (Schema::hasColumn('users', 'is_active')) {
            if (Schema::hasIndex('users', ['is_active'])) {
                Schema::table('users', function (Blueprint $table): void {
                    $table->dropIndex(['is_active']);
                });
            }

            $columnsToDrop[] = 'is_active';
        }

        if (Schema::hasColumn('users', 'address')) {
            $columnsToDrop[] = 'address';
        }

        if (Schema::hasColumn('users', 'phone')) {
            $columnsToDrop[] = 'phone';
        }

        if ($columnsToDrop !== []) {
            Schema::table('users', function (Blueprint $table) use ($columnsToDrop): void {
                $table->dropColumn($columnsToDrop);
            });
        }
    }
};
