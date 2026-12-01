<?php

namespace App\Services;

use App\Models\Location;
use App\Models\Stock;
use App\Models\StockMovement;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class StockService
{
    // Membuat/mengupdate baris Stock DAN membuat StockMovement dalam satu transaksi.

    public function adjust($productId, $locationId, $quantity, $reason, $userId): Stock
    {
        return DB::transaction(function () use ($productId, $locationId, $quantity, $reason, $userId) {
            $stock = Stock::query()
                ->where('product_id', $productId)
                ->where('location_id', $locationId)
                ->where('batch_no', '')
                ->lockForUpdate()
                ->first();

            if (!$stock) {
                $location = Location::findOrFail($locationId);
                $stock = Stock::create([
                    'product_id' => $productId,
                    'warehouse_id' => $location->warehouse_id,
                    'location_id' => $locationId,
                    'batch_no' => '',
                    'quantity' => 0,
                    'reserved_quantity' => 0,
                ]);
            }

            $newQuantity = $stock->quantity + $quantity;

            if ($newQuantity < 0) {
                throw new RuntimeException(
                    "Stok tidak mencukupi untuk adjustment. Stok saat ini: {$stock->quantity}, adjustment: {$quantity}."
                );
            }

            if ($newQuantity < $stock->reserved_quantity) {
                throw new RuntimeException(
                    "Stok setelah adjustment ({$newQuantity}) tidak boleh lebih kecil dari stok yang sedang direservasi ({$stock->reserved_quantity})."
                );
            }

            $stock->quantity = $newQuantity;
            $stock->save();

            StockMovement::create([
                'product_id' => $productId,
                'warehouse_id' => $stock->warehouse_id,
                'location_id' => $locationId,
                'type' => 'adjustment',
                'quantity' => $quantity,
                'reason' => $reason,
                'created_by' => $userId,
            ]);

            return $stock->fresh();
        });
    }

    public function receive($productId, $locationId, $quantity, $referenceType, $referenceId, $userId)
    {
        return DB::transaction(function () use ($productId, $locationId, $quantity, $referenceType, $referenceId, $userId) {
            $stock = Stock::query()
                ->where('product_id', $productId)
                ->where('location_id', $locationId)
                ->where('batch_no', '')
                ->lockForUpdate()
                ->first();

            if (!$stock) {
                $location = Location::findOrFail($locationId);
                $stock = Stock::create([
                    'product_id' => $productId,
                    'warehouse_id' => $location->warehouse_id,
                    'location_id' => $locationId,
                    'batch_no' => '',
                    'quantity' => 0,
                    'reserved_quantity' => 0,
                ]);
            }

            $stock->quantity += $quantity;
            $stock->save();

            StockMovement::create([
                'product_id' => $productId,
                'warehouse_id' => $stock->warehouse_id,
                'location_id' => $locationId,
                'type' => 'in',
                'quantity' => $quantity,
                'reference_type' => $referenceType,
                'reference_id' => $referenceId,
                'created_by' => $userId,
            ]);

            return $stock->fresh();
        });
    }

    public function ship($productId, $locationId, $quantity, $referenceType, $referenceId, $userId)
    {
        return DB::transaction(function () use ($productId, $locationId, $quantity, $referenceType, $referenceId, $userId) {
            $stock = Stock::query()
                ->where('product_id', $productId)
                ->where('location_id', $locationId)
                ->where('batch_no', '')
                ->lockForUpdate()
                ->firstOrFail();

            // validasi stok fisik cukup
            if ($stock->quantity < $quantity) {
                throw new RuntimeException(
                    "Stok fisik tidak mencukupi untuk shipment. Tersedia: {$stock->quantity}, dibutuhkan: {$quantity}."
                );
            }

            // validasi reservasi cukup
            if ($stock->reserved_quantity < $quantity) {
                throw new RuntimeException(
                    "Reservasi stok tidak mencukupi untuk shipment. Reserved: {$stock->reserved_quantity}, dibutuhkan: {$quantity}."
                );
            }

            // kurangi stok dan reservasi sekaligus
            $stock->quantity -= $quantity;
            $stock->reserved_quantity -= $quantity;
            $stock->save();

            // buat audit trail movement
            StockMovement::create([
                'product_id' => $productId,
                'warehouse_id' => $stock->warehouse_id,
                'location_id' => $locationId,
                'type' => 'out',
                'quantity' => $quantity,
                'reference_type' => $referenceType,
                'reference_id' => $referenceId,
                'created_by' => $userId,
            ]);
            return $stock->fresh();
        });
    }
}
