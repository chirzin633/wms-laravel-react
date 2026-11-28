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
        Schema::create('sales_order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sales_order_id')->constrained('sales_orders')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->restrictOnDelete();

            $table->unsignedInteger('quantity_ordered');
            $table->unsignedInteger('quantity_picked')->default(0);
            $table->unsignedInteger('quantity_shipped')->default(0);

            $table->timestamps();

            $table->index('sales_order_id');
            $table->index('product_id');
        });

        DB::statement('ALTER TABLE sales_order_items ADD CONSTRAINT chk_so_item_picked_lte_ordered CHECK (quantity_picked <= quantity_ordered)');
        DB::statement('ALTER TABLE sales_order_items ADD CONSTRAINT chk_so_item_shipped_lte_ordered CHECK (quantity_shipped <= quantity_ordered)');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sales_order_items');
    }
};
