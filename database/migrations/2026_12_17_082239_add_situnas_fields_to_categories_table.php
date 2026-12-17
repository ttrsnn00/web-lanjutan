<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $hasSlug = Schema::hasColumn('categories', 'slug');
        $hasDescription = Schema::hasColumn('categories', 'description');

        Schema::table('categories', function (Blueprint $table) use ($hasSlug, $hasDescription): void {
            if (! $hasSlug) {
                $table->string('slug', 255)
                    ->nullable()
                    ->after('name');
            }

            if (! $hasDescription) {
                $table->text('description')
                    ->nullable()
                    ->after('slug');
            }
        });

        // Backfill slug unik untuk data kategori yang sudah ada sebelumnya.
        $existingCategories = DB::table('categories')
            ->select(['id', 'name', 'slug'])
            ->orderBy('id')
            ->get();

        $usedSlugs = [];
        foreach ($existingCategories as $row) {
            if (! empty($row->slug)) {
                $usedSlugs[] = $row->slug;
            }
        }

        foreach ($existingCategories as $row) {
            if (! empty($row->slug)) {
                continue;
            }

            $baseSlug = Str::slug((string) $row->name);
            if ($baseSlug === '') {
                $baseSlug = 'kategori';
            }

            $candidate = $baseSlug;
            $counter = 2;
            while (in_array($candidate, $usedSlugs, true)) {
                $candidate = "{$baseSlug}-{$counter}";
                $counter++;
            }

            $usedSlugs[] = $candidate;

            DB::table('categories')
                ->where('id', $row->id)
                ->update(['slug' => $candidate]);
        }

        Schema::table('categories', function (Blueprint $table): void {
            $table->string('slug', 255)->nullable(false)->change();
        });

        if (! Schema::hasIndex('categories', ['slug'], 'unique')) {
            Schema::table('categories', function (Blueprint $table): void {
                $table->unique('slug');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('categories', 'slug') && Schema::hasIndex('categories', ['slug'], 'unique')) {
            Schema::table('categories', function (Blueprint $table): void {
                $table->dropUnique(['slug']);
            });
        }

        $columnsToDrop = [];
        if (Schema::hasColumn('categories', 'description')) {
            $columnsToDrop[] = 'description';
        }
        if (Schema::hasColumn('categories', 'slug')) {
            $columnsToDrop[] = 'slug';
        }

        if ($columnsToDrop !== []) {
            Schema::table('categories', function (Blueprint $table) use ($columnsToDrop): void {
                $table->dropColumn($columnsToDrop);
            });
        }
    }
};
