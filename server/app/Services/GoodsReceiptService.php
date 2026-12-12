<?php

namespace App\Services;

use App\Models\GoodsReceipt;
use App\Models\GoodsReceiptItem;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class GoodsReceiptService
{
    public function __construct(private readonly StockService $stockService) {}

    public function receive(array $validated, int $userId): GoodsReceipt
    {
        return DB::transaction(function () use ($validated, $userId) {

            $po = PurchaseOrder::lockForUpdate()->findOrFail($validated['purchase_order_id']);

            if (!in_array($po->status, ['approved', 'partial_received'], true)) {
                throw new RuntimeException(
                    "PO tidak dapat diterima. Status saat ini: {$po->status}. Hanya PO approved atau partial_received yang bisa menerima barang."
                );
            }

            $nextSeq = (int) DB::selectOne(
                "SELECT nextval(pg_get_serial_sequence('goods_receipts', 'id')) AS val"
            )->val;
            $code = 'GR-' . date('Y') . '-' . str_pad((string) $nextSeq, 4, '0', STR_PAD_LEFT);

            $gr = GoodsReceipt::create([
                'code'              => $code,
                'purchase_order_id' => $po->id,
                'received_by'       => $userId,
                'received_at'       => Carbon::parse($validated['received_at'])
                    ->setTimezone('Asia/Jakarta')
                    ->setTimeFrom(now('Asia/Jakarta'))
                    ->utc(),
                'notes'             => $validated['notes'] ?? null,
                'status'            => 'completed',
            ]);

            foreach ($validated['items'] as $item) {
                $poItem = PurchaseOrderItem::where('purchase_order_id', $po->id)
                    ->where('product_id', $item['product_id'])
                    ->lockForUpdate()
                    ->first();

                if (!$poItem) {
                    throw new RuntimeException("Produk ID {$item['product_id']} tidak ditemukan dalam Purchase Order.");
                }

                if ($item['quantity_received'] > $poItem->remaining_quantity) {
                    throw new RuntimeException(
                        "Jumlah diterima ({$item['quantity_received']}) untuk produk ID {$item['product_id']} melebihi sisa pesanan ({$poItem->remaining_quantity})."
                    );
                }

                GoodsReceiptItem::create([
                    'goods_receipt_id'  => $gr->id,
                    'product_id'        => $item['product_id'],
                    'location_id'       => $item['location_id'],
                    'quantity_received' => $item['quantity_received'],
                ]);

                $this->stockService->receive(
                    productId: $item['product_id'],
                    locationId: $item['location_id'],
                    quantity: $item['quantity_received'],
                    referenceType: GoodsReceipt::class,
                    referenceId: $gr->id,
                    userId: $userId,
                );

                $poItem->quantity_received += $item['quantity_received'];
                $poItem->save();
            }

            $this->updatePoStatus($po);

            return $gr->load(['purchaseOrder', 'receiver', 'items.product', 'items.location']);
        });
    }

    private function updatePoStatus(PurchaseOrder $po): void
    {
        $po->load('items');

        $allFullyReceived = true;
        $anyReceived = false;

        foreach ($po->items as $item) {
            if ($item->quantity_received > 0) {
                $anyReceived = true;
            }
            if (!$item->isFullyReceived()) {
                $allFullyReceived = false;
            }
        }

        if ($allFullyReceived) {
            $po->status = 'fully_received';
        } elseif ($anyReceived) {
            $po->status = 'partial_received';
        }

        $po->save();
    }
}
