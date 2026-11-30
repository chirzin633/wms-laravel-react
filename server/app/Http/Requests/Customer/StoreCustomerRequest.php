<?php

namespace App\Http\Requests\Customer;

use Illuminate\Foundation\Http\FormRequest;
use Override;

class StoreCustomerRequest extends FormRequest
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
            'name'    => ['required', 'string', 'max:255'],
            'phone'   => ['nullable', 'string', 'max:30'],
            'email'   => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string', 'max:1000'],
        ];
    }

    #[Override]
    public function messages()
    {
        return [
            'name.required'  => 'Nama customer wajib diisi.',
            'name.max'       => 'Nama customer maksimal 255 karakter.',
            'phone.max'      => 'Nomor telepon maksimal 30 karakter.',
            'email.email'    => 'Format email tidak valid.',
            'email.max'      => 'Email maksimal 255 karakter.',
            'address.max'    => 'Alamat maksimal 1000 karakter.',
        ];
    }
}
