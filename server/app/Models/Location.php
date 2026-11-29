<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Location extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'warehouse_id',
        'code',
        'zone',
        'rack',
        'bin',
        'type',
    ];

    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function stocks(): HasMany
    {
        return $this->hasMany(Stock::class);
    }

    public function scopeSearch(Builder $query, $term)
    {
        if ($term) {
            return $query->where(function ($q) use ($term) {
                $q->where('code', 'ilike', "%{$term}%")
                    ->orWhere('zone', 'ilike', "%{$term}%")
                    ->orWhere('rack', 'ilike', "%{$term}%");
            });
        }

        return $query;
    }

    public function scopeOfType(Builder $query, $type)
    {
        if ($type) {
            return $query->where('type', $type);
        }

        return $query;
    }

    public function isStorage(): bool
    {
        return $this->type === 'storage';
    }

    public function isReceiving(): bool
    {
        return $this->type === 'receiving';
    }

    public function isQuarantine(): bool
    {
        return $this->type === 'quarantine';
    }
}
