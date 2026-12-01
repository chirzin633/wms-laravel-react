<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PickingItemResource extends JsonResource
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
            'product_id' => $this->product_id,
            'product' => $this->whenLoaded('product', fn() => [
                'id' => $this->product->id,
                'sku' => $this->product->sku,
                'name' => $this->product->name,
                'unit' => $this->product->unit,
            ]),
            'location_id' => $this->location_id,
            'location' => $this->whenLoaded('location', fn() => [
                'id' => $this->location->id,
                'code' => $this->location->code,
                'zone' => $this->location->zone,
                'rack' => $this->location->rack,
                'bin' => $this->location->bin,
            ]),
            'quantity_to_pick' => $this->quantity_to_pick,
            'quantity_picked' => $this->quantity_picked,
            'remaining' => $this->remaining_to_pick,
            'is_fully_picked' => $this->isFullyPicked(),
        ];
    }
}
