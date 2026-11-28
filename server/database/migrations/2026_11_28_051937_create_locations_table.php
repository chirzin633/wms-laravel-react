<?php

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
        Schema::create('locations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('warehouse_id')->constrained('warehouses')->restrictOnDelete();
            $table->string('code');
            $table->string('zone');
            $table->string('rack');
            $table->string('bin');
            $table->enum('type', ['storage', 'receiving', 'quarantine'])->default('storage');

            $table->softDeletes();
            $table->timestamps();

            $table->unique(['warehouse_id', 'code']);

            $table->index('code');
            $table->index('zone');
            $table->index('type');
            $table->index('warehouse_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('locations');
    }
};
