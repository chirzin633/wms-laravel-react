<?php

namespace App\Http\Requests\GoodsReceipt;

use App\Models\PurchaseOrder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Override;

class StoreGoodsReceiptRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->hasMinRole('staff');
    }

    public function rules(): array
    {
        return [
            'purchase_order_id' => ['required', 'integer', Rule::exists('purchase_orders', 'id')->whereNull('deleted_at')],
            'received_at' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer', Rule::exists('products', 'id')->whereNull('deleted_at')],
            'items.*.location_id' => ['required', 'integer', Rule::exists('locations', 'id')->whereNull('deleted_at')->whereIn('type', ['storage', 'receiving'])],
            'items.*.quantity_received' => ['required', 'integer', 'min:1'],
        ];
    }

    #[Override]
    public function messages()
    {
        return [
            'purchase_order_id.required' => 'Purchase Order wajib dipilih.',
            'purchase_order_id.exists' => 'Purchase Order tidak ditemukan.',
            'received_at.required' => 'Tanggal penerimaan wajib diisi.',
            'received_at.date' => 'Format tanggal penerimaan tidak valid.',
            'items.required' => 'Daftar item penerimaan wajib diisi.',
            'items.min' => 'GR harus memiliki minimal 1 item.',
            'items.*.product_id.required' => 'Produk wajib dipilih.',
            'items.*.product_id.exists' => 'Produk tidak ditemukan.',
            'items.*.location_id.required' => 'Lokasi tujuan putaway wajib dipilih.',
            'items.*.location_id.exists' => 'Lokasi tidak ditemukan.',
            'items.*.quantity_received.required' => 'Jumlah diterima wajib diisi.',
            'items.*.quantity_received.min' => 'Jumlah diterima minimal 1.',
        ];
    }

    public function withValidator($validator)
    {
        $validator->after(function ($validator) {
            $poId = $this->input('purchase_order_id');

            if (!$poId || $validator->errors()->isNotEmpty()) {
                return;
            }

            $po = PurchaseOrder::with('items')->find($poId);

            if (!$po) {
                return;
            }

            // PO harus dengan status approved jika ingin bisa menerima barang
            if (!in_array($po->status, ['approved', 'partial_received'], true)) {
                $validator->errors()->add(
                    'purchase_order_id',
                    "PO tidak dapat diterima. Status saat ini: {$po->status}. Hanya PO approved atau partial_received yang bisa menerima barang."
                );

                return;
            }

            // buat map product_id => remaining qty dari PO items
            $remainingMap = [];
            foreach ($po->items as $item) {
                $remainingMap[$item->product_id] = ($remainingMap[$item->product_id] ?? 0) + $item->remaining_quantity;
            }

            // validasi setiap item GR
            $grItems = $this->input('items', []);
            foreach ($grItems as $index => $grItem) {
                $productId = $grItem['product_id'] ?? null;
                $qtyReceived = $grItem['quantity_received'] ?? 0;

                // Produk harus ada di PO
                if (!isset($remainingMap[$productId])) {
                    $validator->errors()->add(
                        "items.{$index}.product_id",
                        'Produk ini tidak ada dalam Purchase Order.'
                    );
                    continue;
                }

                // Qty diterima tidak boleh melebihi sisa PO
                if ($qtyReceived > $remainingMap[$productId]) {
                    $validator->errors()->add(
                        "items.{$index}.quantity_received",
                        "Jumlah diterima ({$qtyReceived}) melebihi sisa pesanan ({$remainingMap[$productId]})."
                    );
                }

                $remainingMap[$productId] -= $qtyReceived;
            }
        });
    }
}
