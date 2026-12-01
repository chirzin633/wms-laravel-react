<?php

namespace App\Services;

use App\Models\PickingList;
use App\Models\SalesOrder;
use App\Models\SalesOrderItem;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class PickingService
{
    public function pick(PickingList $pickingList, $pickItems, $userId)
    {
        return DB::transaction(function () use ($pickingList, $pickItems, $userId) {
            //  Lock PL untuk mencegah concurrent picking
            $lockedPl = PickingList::query()
                ->whereKey($pickingList->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (!$lockedPl->isPending() && !$lockedPl->isInProgress()) {
                throw new RuntimeException(
                    "Picking List tidak dapat diproses. Status saat ini: {$lockedPl->status}. Hanya PL pending atau in_progress yang bisa di-pick."
                );
            }

            $lockedPl->load(['items.product', 'items.location']);

            $itemMap = $lockedPl->items->keyBy('id');

            foreach ($pickItems as $index => $pickData) {
                $pickingItemId = $pickData['picking_item_id'];
                $inputSku = $pickData['sku'];
                $inputLocationCode = $pickData['location_code'];
                $qtyPicked = $pickData['quantity_picked'];

                // Cek apakah picking item ada di PL ini
                if (!isset($itemMap[$pickingItemId])) {
                    throw new RuntimeException(
                        "Item picking ID {$pickingItemId} tidak ditemukan dalam Picking List {$lockedPl->code}."
                    );
                }

                $pickingItem = $itemMap[$pickingItemId];

                // Validasi SKU sesuai
                if (strcasecmp(trim($pickingItem->product->sku), trim($inputSku)) !== 0) {
                    throw new RuntimeException(
                        "SKU tidak sesuai untuk item #{$index}. Diharapkan: {$pickingItem->product->sku}, diinput: {$inputSku}."
                    );
                }

                // Validasi lokasi sesuai yang ditugaskan
                if (strcasecmp(trim($pickingItem->location->code), trim($inputLocationCode)) !== 0) {
                    throw new RuntimeException(
                        "Lokasi tidak sesuai untuk item #{$index} ({$pickingItem->product->sku}). "
                            . "Diharapkan: {$pickingItem->location->code}, diinput: {$inputLocationCode}."
                    );
                }

                // Validasi qty tidak melebihi sisa yang harus di-pick
                $remainingToPick = $pickingItem->quantity_to_pick - $pickingItem->quantity_picked;
                if ($qtyPicked > $remainingToPick) {
                    throw new RuntimeException(
                        "Jumlah picked ({$qtyPicked}) melebihi sisa yang harus di-pick ({$remainingToPick}) "
                            . "untuk {$pickingItem->product->sku} di lokasi {$pickingItem->location->code}."
                    );
                }

                // Update quantity_picked
                $pickingItem->quantity_picked += $qtyPicked;
                $pickingItem->save();

                // Sinkronkan quantity_picked di sales_order_items (total per produk di SO)
                $soItem = SalesOrderItem::query()
                    ->where('sales_order_id', $lockedPl->sales_order_id)
                    ->where('product_id', $pickingItem->product_id)
                    ->lockForUpdate()
                    ->firstOrFail();

                $soItem->quantity_picked += $qtyPicked;
                $soItem->save();
            }

            // Reload items untuk cek status terbaru
            $lockedPl->load('items');

            // Auto-update status PL
            $allDone = true;
            $anyPicked = false;

            foreach ($lockedPl->items as $item) {
                if ($item->quantity_picked > 0) {
                    $anyPicked = true;
                }

                if (!$item->isFullyPicked()) {
                    $allDone = false;
                }
            }

            if ($allDone) {
                $lockedPl->status = 'done';
            } elseif ($anyPicked) {
                $lockedPl->status = 'in_progress';
            }

            if ($lockedPl->assigned_to === null) {
                $lockedPl->assigned_to = $userId;
            }

            $lockedPl->save();

            // Auto-update status SO ke 'picking' jika belum
            $so = SalesOrder::query()
                ->whereKey($lockedPl->sales_order_id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($so->isConfirmed()) {
                $so->status = 'picking';
                $so->save();
            }

            return $lockedPl->fresh(['salesOrder', 'assignee', 'items.product', 'items.location']);
        });
    }
}
