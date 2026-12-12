<?php

namespace App\Services;

use App\Models\SalesOrder;
use App\Models\Shipment;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class ShipmentService
{
    public function __construct(private readonly StockService $stockService) {}

    public function ship($validated, $userId)
    {
        return DB::transaction(function () use ($validated, $userId) {
            $so = SalesOrder::query()
                ->with(['pickingList.items.product', 'items'])
                ->lockForUpdate()
                ->findOrFail($validated['sales_order_id']);

            // double check status
            if (!$so->isPicking()) {
                throw new RuntimeException(
                    "SO tidak dapat dikirim. Status saat ini: {$so->status}."
                );
            }

            if (!$so->pickingList || !$so->pickingList->isDone()) {
                throw new RuntimeException("Picking list belum selesai.");
            }

            if ($so->shipment()->exists()) {
                throw new RuntimeException(
                    'Shipment sudah dibuat untuk Sales Order ini.'
                );
            }

            // Generate kode shipment
            $nextSeq = (int) DB::selectOne(
                "SELECT nextval(pg_get_serial_sequence('shipments', 'id')) AS val"
            )->val;
            $code = 'SHP-' . date('Y') . '-' . str_pad((string) $nextSeq, 4, '0', STR_PAD_LEFT);

            // buat shipment record
            $shipment = Shipment::create([
                'code' => $code,
                'sales_order_id' => $so->id,
                'courier' => $validated['courier'],
                'tracking_no' => $validated['tracking_no'] ?? null,
                'shipped_at' => $validated['shipped_at'],
                'created_by' => $userId
            ]);

            $pickingItems = $so->pickingList->items
                ->sortBy([
                    ['product_id', 'asc'],
                    ['location_id', 'asc'],
                ]);

            // Kurangi stok berdasarkan alokasi di PickingItem
            foreach ($pickingItems as $pickingItem) {
                // Kurangi stok fisik dan reservasi via StockService
                $this->stockService->ship(
                    productId: $pickingItem->product_id,
                    locationId: $pickingItem->location_id,
                    quantity: $pickingItem->quantity_picked,
                    referenceType: SalesOrder::class,
                    referenceId: $so->id,
                    userId: $userId,
                );
            }

            // Update quantity_shipped di setiap SO Item
            foreach ($so->items as $soItem) {
                $soItem->quantity_shipped = $soItem->quantity_ordered;
                $soItem->save();
            }

            // Ubah status SO ke shipped
            $so->status = 'shipped';
            $so->save();

            return $shipment->load(['salesOrder.customer', 'creator']);
        });
    }
}
