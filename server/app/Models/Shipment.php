<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Shipment extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'code',
        'sales_order_id',
        'courier',
        'tracking_no',
        'shipped_at',
        'created_by'
    ];

    protected $casts = [
        'shipped_at' => 'datetime',
    ];

    public function salesOrder(): BelongsTo
    {
        return $this->belongsTo(SalesOrder::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function scopeSearch(Builder $query, $term)
    {
        if ($term) {
            return $query->where(function ($q) use ($term) {
                $q->where('code', 'ilike', "%{$term}%")
                    ->orWhere('tracking_no', 'ilike', "%{$term}%");
            });
        }

        return $query;
    }

    public function scopeBetweenDates(Builder $query, $from = null, $to = null)
    {
        if ($from) {
            $query->whereDate('shipped_at', '>=', $from);
        }

        if ($to) {
            $query->whereDate('shipped_at', '<=', $to);
        }

        return $query;
    }
}
