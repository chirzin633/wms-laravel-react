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
        Schema::create('stocks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->restrictOnDelete();
            $table->foreignId('warehouse_id')->constrained('warehouses')->restrictOnDelete();
            $table->foreignId('location_id')->constrained('locations')->restrictOnDelete();

            $table->string('batch_no')->default('');
            $table->timestamp('expired_at')->nullable();
            $table->unsignedInteger('quantity')->default(0);
            $table->unsignedBigInteger('reserved_quantity')->default(0);


            $table->softDeletes();
            $table->timestamps();

            $table->unique(['product_id', 'location_id', 'batch_no']);

            $table->index('product_id');
            $table->index('warehouse_id');
            $table->index('location_id');
            $table->index('batch_no');
            $table->index('expired_at');
        });

        DB::statement('ALTER TABLE stocks ADD CONSTRAINT chk_reserved_lte_quantity CHECK (reserved_quantity <= quantity)');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stocks');
    }
};
