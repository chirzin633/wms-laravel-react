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
        Schema::create('picking_items', function (Blueprint $table) {
            $table->id();

            $table->foreignId('picking_list_id')->constrained('picking_lists')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->restrictOnDelete();
            $table->foreignId('location_id')->constrained('locations')->restrictOnDelete();

            $table->unsignedInteger('quantity_to_pick');
            $table->unsignedInteger('quantity_picked')->default(0);

            $table->timestamps();

            $table->index('picking_list_id');
            $table->index('product_id');
            $table->index('location_id');
        });

        DB::statement('ALTER TABLE picking_items ADD CONSTRAINT chk_picking_item_picked_lte_to_pick CHECK (quantity_picked <= quantity_to_pick)');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('picking_items');
    }
};
