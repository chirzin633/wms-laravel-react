<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PickingItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'picking_list_id',
        'product_id',
        'location_id',
        'quantity_to_pick',
    ];

    protected $casts = [
        'quantity_to_pick' => 'integer',
        'quantity_picked' => 'integer',
    ];

    public function pickingList(): BelongsTo
    {
        return $this->belongsTo(PickingList::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function getRemainingToPickAttribute(): int
    {
        return $this->quantity_to_pick - $this->quantity_picked;
    }

    public function isFullyPicked(): bool
    {
        return $this->quantity_picked >= $this->quantity_to_pick;
    }
}
