<?php

namespace App\Services;

use App\Models\Location;
use App\Models\Product;
use App\Models\SalesOrder;
use App\Models\Stock;
use App\Models\StockMovement;
use Illuminate\Support\Facades\DB;

class DashboardService
{
    public function getData($days = 7)
    {
        return [
            'summary' => $this->getSummary(),
            'inbound_vs_outbound' => $this->getInboundVsOutbound($days),
            'stock_by_category' => $this->getStockByCategory(),
            'low_stock' => $this->getLowStock(),
            'recent_movements' => $this->getRecentMovements(),
            'section_usage' => $this->getSectionUsage()
        ];
    }

    private function getSummary()
    {
        $totalSku = Product::query()
            ->where('is_active', true)
            ->whereNull('deleted_at')
            ->count();

        $totalStock = Stock::query()->sum('quantity');

        // Low stock: join products untuk bandingkan quantity < min_stock
        $lowStockCount = DB::query()
            ->fromSub($this->lowStockBaseQuery()->select('products.id'), 'low_stock_products')
            ->count();

        // Pending orders: SO dengan status confirmed atau picking
        $pendingOrders = SalesOrder::query()
            ->whereNull('deleted_at')
            ->whereIn('status', ['confirmed', 'picking'])
            ->count();

        return [
            'total_sku' => $totalSku,
            'total_stock' => (int) $totalStock,
            'low_stock_count' => $lowStockCount,
            'pending_orders' => $pendingOrders
        ];
    }

    private function getInboundVsOutbound($days)
    {
        $fromDate = now()->subDays($days - 1)->startOfDay();

        $movements = StockMovement::query()
            ->select(
                DB::raw("DATE(created_at) as date"),
                DB::raw("SUM(CASE WHEN type = 'in' THEN quantity ELSE 0 END) as inbound"),
                DB::raw("SUM(CASE WHEN type = 'out' THEN quantity ELSE 0 END) as outbound")
            )
            ->where('created_at', '>=', $fromDate)
            ->whereIn('type', ['in', 'out'])
            ->groupBy(DB::raw("DATE(created_at)"))
            ->orderBy('date')
            ->get();

        // isi hari yang tidak ada movement dengan nilai 0
        $result = [];
        for ($i = $days - 1; $i >= 0; $i--) {
            $date = now()->subDays($i)->format('Y-m-d');
            $found = $movements->firstWhere('date', $date);

            $result[] = [
                'date' => $date,
                'in' => (int) ($found?->inbound ?? 0),
                'out' => (int) ($found?->outbound ?? 0),
            ];
        }

        return $result;
    }

    // Stock per kategori
    private function getStockByCategory()
    {
        return Stock::query()
            ->join('products', 'stocks.product_id', '=', 'products.id')
            ->join('categories', 'products.category_id', '=', 'categories.id')
            ->where('products.is_active', true)
            ->whereNull('products.deleted_at')
            ->whereNull('categories.deleted_at')
            ->select(
                'categories.name as category',
                DB::raw('SUM(stocks.quantity) as total')
            )
            ->groupBy('categories.id', 'categories.name')
            ->orderByDesc('total')
            ->get()
            ->map(fn($row) => [
                'category' => $row->category,
                'total' => (int) $row->total,
            ])
            ->toArray();
    }

    // Top 5 produk paling kritis (stok < min_stock).
    private function getLowStock()
    {
        return $this->lowStockBaseQuery()
            ->select(
                'products.id as product_id',
                'products.sku',
                'products.name',
                DB::raw('COALESCE(SUM(stocks.quantity), 0) as quantity'),
                'products.min_stock'
            )
            ->orderByRaw('COALESCE(SUM(stocks.quantity), 0) ASC')
            ->limit(5)
            ->get()
            ->map(fn($row) => [
                'product_id' => $row->product_id,
                'sku'        => $row->sku,
                'name'       => $row->name,
                'quantity'   => (int) $row->quantity,
                'min_stock'  => (int) $row->min_stock,
            ])
            ->toArray();
    }

    // 10 aktivitas pergerakan stok terakhir
    private function getRecentMovements()
    {
        return StockMovement::query()
            ->with(['product', 'creator', 'reference'])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(10)
            ->get()
            ->map(fn($movement) => [
                'id'         => $movement->id,
                'product'    => $movement->product?->name ?? 'Unknown',
                'type'       => $movement->type,
                'quantity'   => $movement->quantity,
                'reference' => $movement->reference?->code ?? ($movement->reference_type ? class_basename($movement->reference_type) . '#' . $movement->reference_id : '-'),
                'created_by' => $movement->creator?->name ?? 'Unknown',
                'created_at' => $movement->created_at?->toISOString(),
            ])
            ->toArray();
    }

    private function lowStockBaseQuery()
    {
        return Product::query()
            ->leftJoin('stocks', 'products.id', '=', 'stocks.product_id')
            ->where('products.is_active', true)
            ->groupBy('products.id', 'products.sku', 'products.name', 'products.min_stock')
            ->havingRaw('COALESCE(SUM(stocks.quantity), 0) < products.min_stock');
    }

    private function getSectionUsage()
    {
        $total = Location::query()
            ->where('type', 'storage')
            ->whereNull('deleted_at')
            ->count();

        $occupied = Stock::query()
            ->join('locations', 'stocks.location_id', '=', 'locations.id')
            ->where('locations.type', 'storage')
            ->whereNull('locations.deleted_at')
            ->where('stocks.quantity', '>', 0)
            ->distinct()
            ->count('stocks.location_id');

        return [
            'percent' => $total > 0 ? (int) round(($occupied / $total) * 100) : 0,
            'name' => 'Location Used',
            'occupied' => $occupied,
            'total' => $total,
        ];
    }
}
