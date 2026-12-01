<?php

namespace App\Http\Requests\PickingList;

use Illuminate\Foundation\Http\FormRequest;
use Override;

class PickItemsRequest extends FormRequest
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
            'items' => ['required', 'array', 'min:1'],
            'items.*.picking_item_id' => ['required', 'integer', 'distinct', 'exists:picking_items,id'],
            'items.*.sku' => ['required', 'string', 'max:50'],
            'items.*.location_code' => ['required', 'string', 'max:50'],
            'items.*.quantity_picked' => ['required', 'integer', 'min:1'],
        ];
    }

    #[Override]
    public function messages()
    {
        return [
            'items.required' => 'Daftar item picking wajib diisi.',
            'items.min' => 'Minimal 1 item harus di-pick.',
            'items.*.picking_item_id.required' => 'ID picking item wajib diisi.',
            'items.*.picking_item_id.exists' => 'Picking item tidak ditemukan.',
            'items.*.sku.required' => 'SKU produk wajib diisi.',
            'items.*.location_code.required' => 'Kode lokasi wajib diisi.',
            'items.*.quantity_picked.required' => 'Jumlah picked wajib diisi.',
            'items.*.quantity_picked.min' => 'Jumlah picked minimal 1.',
            'items.*.picking_item_id.distinct' => 'Picking item tidak boleh duplikat dalam satu request.'
        ];
    }
}
