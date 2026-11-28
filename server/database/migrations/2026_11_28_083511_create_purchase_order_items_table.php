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
        Schema::create('purchase_order_items', function (Blueprint $table) {
            $table->id();

            $table->foreignId('purchase_order_id')->constrained('purchase_orders')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->restrictOnDelete();

            $table->unsignedInteger('quantity_ordered');
            $table->unsignedInteger('quantity_received')->default(0);

            $table->unsignedBigInteger('unit_price');

            $table->timestamps();

            $table->index('purchase_order_id');
            $table->index('product_id');
        });

        DB::statement('ALTER TABLE purchase_order_items ADD CONSTRAINT chk_po_item_received_lte_ordered CHECK (quantity_received <= quantity_ordered)');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('purchase_order_items');
    }
};
