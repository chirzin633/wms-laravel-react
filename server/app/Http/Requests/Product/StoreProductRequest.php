<?php

namespace App\Http\Requests\Product;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Override;

class StoreProductRequest extends FormRequest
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
            'category_id' => ['required', 'integer', Rule::exists('categories', 'id')->whereNull('deleted_at')],
            'sku' => ['required', 'string', 'max:50', 'unique:products,sku'],
            'barcode' => ['nullable', 'string', 'max:100', 'unique:products,barcode'],
            'name' => ['required', 'string', 'max:255'],
            'unit' => ['required', 'string', 'max:20'],
            'min_stock' => ['required', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean']
        ];
    }

    #[Override]
    public function messages()
    {
        return [
            'category_id.required' => 'Kategori produk wajib dipilih.',
            'category_id.exists'   => 'Kategori tidak ditemukan.',
            'sku.required'         => 'SKU produk wajib diisi.',
            'sku.unique'           => 'SKU produk sudah digunakan.',
            'barcode.unique'       => 'Barcode produk sudah digunakan.',
            'name.required'        => 'Nama produk wajib diisi.',
            'unit.required'        => 'Satuan produk wajib diisi.',
            'min_stock.required'   => 'Stok minimum wajib diisi.',
            'min_stock.min'        => 'Stok minimum tidak boleh negatif.',
        ];
    }
}
