<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class PickingList extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'code',
        'sales_order_id',
        'assigned_to',
    ];

    public function salesOrder(): BelongsTo
    {
        return $this->belongsTo(SalesOrder::class);
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function items(): HasMany
    {
        return $this->hasMany(PickingItem::class);
    }

    public function scopeWithStatus(Builder $query, $status)
    {
        if ($status) {
            return $query->where('status', $status);
        }

        return $query;
    }

    public function scopeSearch(Builder $query, $term)
    {
        if ($term) {
            return $query->where('code', 'ilike', "%{$term}%");
        }

        return $query;
    }

    public function isPending(): bool
    {
        return $this->status === 'pending';
    }

    public function isInProgress(): bool
    {
        return $this->status === 'in_progress';
    }

    public function isDone(): bool
    {
        return $this->status === 'done';
    }

    public function getProgressPercentageAttribute(): float
    {
        $totalToPick = $this->items->sum('quantity_to_pick');

        if ($totalToPick === 0) {
            return 100.0;
        }

        $totalPicked = $this->items->sum('quantity_picked');

        return round(($totalPicked / $totalToPick) * 100, 2);
    }
}
