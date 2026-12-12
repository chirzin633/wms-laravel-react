<?php

namespace App\Services;

use App\Models\PickingItem;
use App\Models\PickingList;
use App\Models\SalesOrder;
use App\Models\SalesOrderItem;
use App\Models\Stock;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class SalesOrderService
{
    public function create($validated)
    {
        return DB::transaction(function () use ($validated) {
            $nextSeq = (int) DB::selectOne(
                "SELECT nextval(pg_get_serial_sequence('sales_orders', 'id')) AS val"
            )->val;
            $code = 'SO-' . date('Y') . '-' . str_pad($nextSeq, 4, '0', STR_PAD_LEFT);

            $so = SalesOrder::create([
                'code' => $code,
                'customer_id' => $validated['customer_id'],
                'ordered_at' => Carbon::parse($validated['ordered_at'])
                    ->setTimezone('Asia/Jakarta')
                    ->setTimeFrom(now('Asia/Jakarta'))
                    ->utc(),
                'notes' => $validated['notes'] ?? null,
                'status' => 'draft',
            ]);

            foreach ($validated['items'] as $item) {
                SalesOrderItem::create([
                    'sales_order_id'   => $so->id,
                    'product_id' => $item['product_id'],
                    'quantity_ordered' => $item['quantity_ordered'],
                ]);
            }

            return $so->load(['customer', 'items.product']);
        });
    }

    public function confirm(SalesOrder $so)
    {
        return DB::transaction(function () use ($so) {
            // Lock SO untuk mencegah double confirm
            $lockedSo = SalesOrder::query()
                ->whereKey($so->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (!$lockedSo->isDraft()) {
                throw new RuntimeException(
                    "SO tidak dapat di-confirm. Status saat ini: {$lockedSo->status}. Hanya SO draft yang bisa di-confirm."
                );
            }

            $lockedSo->load('items.product');
            $pickingItems = [];
            $items = $lockedSo->items->sortBy('product_id');

            // Proses setiap item SO: cek stok + alokasi FIFO
            foreach ($items as $soItem) {
                $remainingNeeded = $soItem->quantity_ordered;

                $stocks = Stock::query()
                    ->where('product_id', $soItem->product_id)
                    ->available()
                    ->fifo()
                    ->lockForUpdate()
                    ->get();

                foreach ($stocks as $stock) {
                    if ($remainingNeeded <= 0) {
                        break;
                    }

                    $availableQty = $stock->available_quantity;
                    if ($availableQty <= 0) {
                        continue;
                    }

                    // Berapa yang bisa dialokasikan dari baris stock ini
                    $allocateQty = min($remainingNeeded, $availableQty);

                    // tambah reserved_quantity
                    $stock->reserved_quantity += $allocateQty;
                    $stock->save();

                    // Catat alokasi untuk PickingItem nanti
                    $pickingItems[] = [
                        'product_id'       => $soItem->product_id,
                        'location_id'      => $stock->location_id,
                        'quantity_to_pick' => $allocateQty,
                    ];

                    $remainingNeeded -= $allocateQty;
                }

                // jika masih ada sisa setelah semua stock dicek → stok tidak cukup
                if ($remainingNeeded > 0) {
                    throw new RuntimeException(
                        "Stok tidak mencukupi untuk produk {$soItem->product->sku} ({$soItem->product->name}). "
                            . "Diminta: {$soItem->quantity_ordered}, tersedia: " . ($soItem->quantity_ordered - $remainingNeeded) . "."
                    );
                }
            }

            // generate PickingList
            $nextPlSeq = (int) DB::selectOne(
                "SELECT nextval(pg_get_serial_sequence('picking_lists', 'id')) AS val"
            )->val;

            $plCode = 'PL-' . date('Y') . '-' . str_pad($nextPlSeq, 4, '0', STR_PAD_LEFT);

            $pickingList = PickingList::create([
                'code' => $plCode,
                'sales_order_id' => $lockedSo->id,
                'status' => 'pending',
            ]);

            // Buat PickingItem dari alokasi FIFO
            foreach ($pickingItems as $piData) {
                PickingItem::create([
                    'picking_list_id' => $pickingList->id,
                    'product_id' => $piData['product_id'],
                    'location_id' => $piData['location_id'],
                    'quantity_to_pick' => $piData['quantity_to_pick'],
                ]);
            }

            // update status ke confirmed
            $lockedSo->status = 'confirmed';
            $lockedSo->save();

            return $lockedSo->fresh(['customer', 'items.product', 'pickingList']);
        });
    }
}
