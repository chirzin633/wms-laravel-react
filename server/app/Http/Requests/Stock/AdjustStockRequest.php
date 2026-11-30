<?php

namespace App\Http\Requests\Stock;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Override;

class AdjustStockRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->hasMinRole('admin');
    }

    public function rules(): array
    {
        return [
            'product_id'  => ['required', 'integer', Rule::exists('products', 'id')->whereNull('deleted_at')],
            'location_id' => ['required', 'integer', Rule::exists('locations', 'id')->whereNull('deleted_at')],
            'quantity'    => ['required', 'integer', 'not_in:0'],
            'reason'      => ['required', 'string', 'max:500'],
        ];
    }

    #[Override]
    public function messages()
    {
        return [
            'product_id.required'  => 'Produk wajib dipilih.',
            'product_id.exists'    => 'Produk tidak ditemukan.',
            'location_id.required' => 'Lokasi wajib dipilih.',
            'location_id.exists'   => 'Lokasi tidak ditemukan.',
            'quantity.required'    => 'Jumlah adjustment wajib diisi.',
            'quantity.not_in'      => 'Jumlah adjustment tidak boleh nol.',
            'reason.required'      => 'Alasan adjustment wajib diisi.',
            'reason.max'           => 'Alasan adjustment maksimal 500 karakter.',
        ];
    }
}
