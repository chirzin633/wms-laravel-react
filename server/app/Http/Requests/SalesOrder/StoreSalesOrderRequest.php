<?php

namespace App\Http\Requests\SalesOrder;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Override;

class StoreSalesOrderRequest extends FormRequest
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
            'customer_id' => ['required', 'integer', Rule::exists('customers', 'id')->whereNull('deleted_at')],
            'ordered_at' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer', 'distinct', Rule::exists('products', 'id')->whereNull('deleted_at')->where('is_active', true)],
            'items.*.quantity_ordered' => ['required', 'integer', 'min:1']
        ];
    }

    #[Override]
    public function messages()
    {
        return [
            'customer_id.required' => 'Customer wajib dipilih.',
            'customer_id.exists' => 'Customer tidak ditemukan.',
            'ordered_at.required' => 'Tanggal pemesanan wajib diisi.',
            'ordered_at.date' => 'Format tanggal pemesanan tidak valid.',
            'items.required' => 'Daftar item SO wajib diisi.',
            'items.min' => 'SO harus memiliki minimal 1 item.',
            'items.*.product_id.required' => 'Produk wajib dipilih.',
            'items.*.product_id.exists' => 'Produk tidak ditemukan atau tidak aktif.',
            'items.*.product_id.distinct' => 'Produk tidak boleh duplikat dalam satu SO.',
            'items.*.quantity_ordered.required' => 'Jumlah pesan wajib diisi.',
            'items.*.quantity_ordered.min' => 'Jumlah pesan minimal 1.',
        ];
    }
}
