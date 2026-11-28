<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Stock extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'product_id',
        'warehouse_id',
        'location_id',
        'batch_no',
        'expired_at',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'reserved_quantity' => 'integer',
        'expired_at' => 'datetime',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function movements(): HasMany
    {
        return $this->hasMany(StockMovement::class);
    }

    public function getAvailableQuantityAttribute()
    {
        return $this->quantity - $this->reserved_quantity;
    }

    public function scopeForProduct(Builder $query, $productId)
    {
        if ($productId) {
            return $query->where('product_id', $productId);
        }

        return $query;
    }

    public function scopeLocation(Builder $query, $locationId)
    {
        if ($locationId) {
            return $query->where('location_id', $locationId);
        }

        return $query;
    }

    public function scopeAvailable(Builder $query)
    {
        return $query->whereColumn('quantity', '>', 'reserved_quantity');
    }

    public function scopeFifo(Builder $query)
    {
        return $query->orderBy('created_at', 'asc')
            ->orderBy('id', 'asc');
    }

    public function scopeLowStock(Builder $query)
    {
        return $query->join('products', 'stocks.product_id', '=', 'products.id')
            ->whereColumn('stocks.quantity', '<', 'products.min_stock')
            ->select('stocks.*');
    }
}
