<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SalesOrderResource extends JsonResource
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
            'customer_id' => $this->customer_id,
            'customer' => $this->whenLoaded('customer', fn() => [
                'id' => $this->customer->id,
                'name' => $this->customer->name,
            ]),
            'status' => $this->status,
            'ordered_at' => $this->ordered_at?->toDateString(),
            'notes' => $this->notes,
            'items' => SalesOrderItemResource::collection($this->whenLoaded('items')),
            'picking_list' => $this->whenLoaded('pickingList', fn() => [
                'id' => $this->pickingList->id,
                'code' => $this->pickingList->code,
                'status' => $this->pickingList->status,
            ]),
            'shipment' => $this->whenLoaded('shipment', fn() => [
                'id' => $this->shipment->id,
                'code' => $this->shipment->code,
                'courier' => $this->shipment->courier,
                'tracking_no' => $this->shipment->tracking_no,
            ]),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
