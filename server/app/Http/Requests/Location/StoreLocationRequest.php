<?php

namespace App\Http\Requests\Location;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Override;

class StoreLocationRequest extends FormRequest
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
        $warehouseId = $this->route('warehouse')?->id ?? $this->route('warehouse');

        return [
            'code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('locations', 'code')
                    ->where('warehouse_id', $warehouseId)
                    ->whereNull('deleted_at')
            ],
            'zone' => ['required', 'string', 'max:20'],
            'rack' => ['required', 'string', 'max:20'],
            'bin'  => ['required', 'string', 'max:20'],
            'type' => ['required', 'string', Rule::in(['storage', 'receiving', 'quarantine'])],
        ];
    }

    #[Override]
    public function messages()
    {
        return [
            'code.required' => 'Kode lokasi wajib diisi.',
            'code.unique'   => 'Kode lokasi sudah digunakan di gudang ini.',
            'zone.required' => 'Zona lokasi wajib diisi.',
            'rack.required' => 'Nomor rak wajib diisi.',
            'bin.required'  => 'Nomor bin wajib diisi.',
            'type.required' => 'Tipe lokasi wajib dipilih.',
            'type.in'       => 'Tipe lokasi harus storage, receiving, atau quarantine.',
        ];
    }
}
