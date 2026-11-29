<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'category_id',
        'sku',
        'barcode',
        'name',
        'unit',
        'min_stock',
        'is_active',
        'qr_code'
    ];

    protected $casts = [
        'min_stock' => 'integer',
        'is_active' => 'boolean'
    ];

    public function stocks(): HasMany
    {
        return $this->hasMany(Stock::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeSearch(Builder $query, $term)
    {
        if ($term) {
            return $query->where(function ($q) use ($term) {
                $q->where('sku', 'ilike', "%{$term}%")
                    ->orWhere('barcode', 'ilike', "%{$term}%")
                    ->orWhere('name', 'ilike', "%{$term}%");
            });
        }

        return $query;
    }

    public function generateQrCodeContent()
    {
        return $this->sku;
    }
}
