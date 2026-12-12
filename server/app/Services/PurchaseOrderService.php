<?php

namespace App\Services;

use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class PurchaseOrderService
{
    public function create($validated)
    {
        return DB::transaction(function () use ($validated) {

            $nextSeq = (int) DB::selectOne("SELECT nextval(pg_get_serial_sequence('purchase_orders', 'id')) AS val")->val;
            $code = 'PO-' . date('Y') . '-' . str_pad($nextSeq, 4, '0', STR_PAD_LEFT);

            $po = PurchaseOrder::create([
                'code' => $code,
                'supplier_id' => $validated['supplier_id'],
                'ordered_at' => Carbon::parse($validated['ordered_at'])
                    ->setTimezone('Asia/Jakarta')
                    ->setTimeFrom(now('Asia/Jakarta'))
                    ->utc(),
                'expected_at' => $validated['expected_at'] ?? null,
                'notes' => $validated['notes'] ?? null,
            ]);

            // buat semua item PO
            foreach ($validated['items'] as $item) {
                PurchaseOrderItem::create([
                    'purchase_order_id' => $po->id,
                    'product_id'        => $item['product_id'],
                    'quantity_ordered'  => $item['quantity_ordered'],
                    'unit_price'        => $item['unit_price'],
                ]);
            }

            return $po->load(['supplier', 'items.product']);
        });
    }

    public function approve(PurchaseOrder $po)
    {
        return DB::transaction(function () use ($po) {
            $lockedPo = PurchaseOrder::query()
                ->whereKey($po->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (!$lockedPo->isDraft()) {
                throw new RuntimeException(
                    "PO tidak dapat di-approve. Status saat ini: {$lockedPo->status}. Hanya PO draft yang bisa di-approve."
                );
            }

            $lockedPo->status = 'approved';
            $lockedPo->save();

            return $lockedPo->fresh(['supplier', 'items.product']);
        });
    }
}
