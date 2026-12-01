<?php

namespace App\Http\Requests\Shipment;

use App\Models\SalesOrder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Override;

class StoreShipmentRequest extends FormRequest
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
            'sales_order_id' => ['required', 'integer', Rule::exists('sales_orders', 'id')->whereNull('deleted_at')],
            'courier' => ['required', 'string', 'max:100'],
            'tracking_no' => ['nullable', 'string', 'max:100'],
            'shipped_at' => ['required', 'date'],
        ];
    }

    #[Override]
    public function messages()
    {
        return [
            'sales_order_id.required' => 'Sales Order wajib dipilih.',
            'sales_order_id.exists' => 'Sales Order tidak ditemukan.',
            'courier.required' => 'Nama kurir wajib diisi.',
            'courier.max' => 'Nama kurir maksimal 100 karakter.',
            'tracking_no.max' => 'Nomor resi maksimal 100 karakter.',
            'shipped_at.required' => 'Tanggal pengiriman wajib diisi.',
            'shipped_at.date' => 'Format tanggal pengiriman tidak valid.',
        ];
    }

    public function withValidator($validator)
    {
        $validator->after(function ($validator) {
            $soId = $this->input('sales_order_id');

            if (!$soId || $validator->errors()->isNotEmpty()) {
                return;
            }

            $so = SalesOrder::with('pickingList')->find($soId);

            if (!$so) {
                return;
            }

            // SO harus berstatus picking
            if (!$so->isPicking()) {
                $validator->errors()->add(
                    'sales_order_id',
                    "SO tidak dapat dikirim. Status saat ini: {$so->status}. Hanya SO dengan status picking yang bisa di-ship."
                );
                return;
            }

            // Picking list harus status done
            if (!$so->pickingList || !$so->pickingList->isDone()) {
                $plStatus = $so->pickingList?->status ?? 'tidak ada';
                $validator->errors()->add(
                    'sales_order_id',
                    "Picking List belum selesai. Status PL: {$plStatus}. Semua item harus di-pick sebelum membuat shipment."
                );
                return;
            }

            // cek apakah shipment sudah ada untuk SO ini
            if ($so->shipment()->exists()) {
                $validator->errors()->add(
                    'sales_order_id',
                    'Shipment sudah dibuat untuk Sales Order ini.'
                );
            }
        });
    }
}
