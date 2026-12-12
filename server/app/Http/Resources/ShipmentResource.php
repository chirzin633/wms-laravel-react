<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ShipmentResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'sales_order_id' => $this->sales_order_id,
            'sales_order' => $this->whenLoaded('salesOrder', fn() => [
                'id' => $this->salesOrder->id,
                'code' => $this->salesOrder->code,
                'status' => $this->salesOrder->status,
                'customer' => $this->salesOrder->relationLoaded('customer') ? [
                    'id' => $this->salesOrder->customer->id,
                    'name' => $this->salesOrder->customer->name,
                ] : null,
                'items' => $this->salesOrder->relationLoaded('items')
                    ? SalesOrderItemResource::collection($this->salesOrder->items) : [],
            ]),
            'created_by' => $this->created_by,
            'creator' => $this->whenLoaded('creator', fn() => $this->creator ? [
                'id' => $this->creator->id,
                'name' => $this->creator->name
            ] : null),
            'courier' => $this->courier,
            'tracking_no' => $this->tracking_no,
            'shipped_at' => $this->shipped_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
