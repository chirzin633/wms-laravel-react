<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Hapus unique constraint standar bawaan migrasi awal
        DB::statement('ALTER TABLE categories DROP CONSTRAINT IF EXISTS categories_slug_unique');
        DB::statement('ALTER TABLE categories DROP CONSTRAINT IF EXISTS categories_name_unique');
        DB::statement('DROP INDEX IF EXISTS categories_slug_unique');
        DB::statement('DROP INDEX IF EXISTS categories_name_unique');

        // Buat Partial Unique Index: hanya berlaku saat deleted_at IS NULL
        DB::statement('CREATE UNIQUE INDEX categories_slug_unique ON categories (slug) WHERE deleted_at IS NULL');
        DB::statement('CREATE UNIQUE INDEX categories_name_unique ON categories (name) WHERE deleted_at IS NULL');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement('DROP INDEX IF EXISTS categories_slug_unique');
        DB::statement('DROP INDEX IF EXISTS categories_name_unique');

        Schema::table('categories', function (Blueprint $table) {
            $table->unique('slug');
        });
    }
};
