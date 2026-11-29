<?php

namespace App\Http\Requests\Product;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Override;

class UpdateProductRequest extends FormRequest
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
        $productId = $this->route('product')?->id ?? $this->route('id');

        return [
            'category_id' => ['sometimes', 'integer', Rule::exists('categories', 'id')->whereNull('deleted_at')],
            'sku'         => [
                'sometimes',
                'string',
                'max:50',
                Rule::unique('products', 'sku')->ignore($productId),
            ],
            'barcode'     => [
                'nullable',
                'string',
                'max:100',
                Rule::unique('products', 'barcode')->ignore($productId),
            ],
            'name'      => ['sometimes', 'string', 'max:255'],
            'unit'      => ['sometimes', 'string', 'max:20'],
            'min_stock' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    #[Override]
    public function messages()
    {
        return [
            'category_id.exists' => 'Kategori tidak ditemukan.',
            'sku.unique'         => 'SKU produk sudah digunakan.',
            'barcode.unique'     => 'Barcode produk sudah digunakan.',
            'min_stock.min'      => 'Stok minimum tidak boleh negatif.',
        ];
    }
}
