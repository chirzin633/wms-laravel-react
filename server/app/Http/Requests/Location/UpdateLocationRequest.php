<?php

namespace App\Http\Requests\Location;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateLocationRequest extends FormRequest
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
        $location = $this->route('location');

        $warehouseId = $location?->warehouse_id ?? ($this->route('warehouse')?->id ?? $this->route('warehouse'));

        return [
            'code' => [
                'sometimes',
                'string',
                'max:50',
                Rule::unique('locations', 'code')
                    ->where('warehouse_id', $warehouseId)
                    ->whereNull('deleted_at')
                    ->ignore($location?->id),
            ],
            'zone' => ['sometimes', 'string', 'max:20'],
            'rack' => ['sometimes', 'string', 'max:20'],
            'bin'  => ['sometimes', 'string', 'max:20'],
            'type' => ['sometimes', 'string', Rule::in(['storage', 'receiving', 'quarantine'])],
        ];
    }
}
