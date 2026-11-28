<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SalesOrderItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'sales_order_id',
        'product_id',
        'quantity_ordered',
    ];

    protected $casts = [
        'quantity_ordered' => 'integer',
        'quantity_picked' => 'integer',
        'quantity_shipped' => 'integer',
    ];

    public function salesOrder(): BelongsTo
    {
        return $this->belongsTo(SalesOrder::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    //  Hitung sisa yang belum di-pick.
    public function getRemainingToPickAttribute(): int
    {
        return $this->quantity_ordered - $this->quantity_picked;
    }

    // Hitung sisa yang belum dikirim.
    public function getRemainingToShipAttribute(): int
    {
        return $this->quantity_ordered - $this->quantity_shipped;
    }

    // Cek apakah item sudah di-pick sepenuhnya
    public function isFullyPicked(): bool
    {
        return $this->quantity_picked >= $this->quantity_ordered;
    }

    // Cek apakah item sudah dikirim sepenuhnya
    public function isFullyShipped(): bool
    {
        return $this->quantity_shipped >= $this->quantity_ordered;
    }
}
