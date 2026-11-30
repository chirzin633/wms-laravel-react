<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StockSummaryResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'product_id' => $this->resource['product_id'],
            'product' => [
                'id' => $this->resource['product']->id,
                'sku' => $this->resource['product']->sku,
                'name' => $this->resource['product']->name,
                'unit' => $this->resource['product']->unit,
                'min_stock' => $this->resource['product']->min_stock,
            ],
            'total_quantity' => $this->resource['total_quantity'],
            'total_reserved' => $this->resource['total_reserved'],
            'total_available' => $this->resource['total_available'],
            'locations' => StockResource::collection($this->resource['stocks']),
        ];
    }
}
