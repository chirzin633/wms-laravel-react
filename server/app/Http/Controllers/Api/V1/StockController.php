<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Stock\AdjustStockRequest;
use App\Http\Resources\StockResource;
use App\Http\Resources\StockSummaryResource;
use App\Models\Product;
use App\Models\Stock;
use App\Services\StockService;
use Illuminate\Http\Request;
use RuntimeException;

class StockController extends Controller
{
    public function __construct(private readonly StockService $stockService) {}

    public function index(Request $request)
    {
        $perPage = min(max((int) $request->query('per_page', 15), 1), 100);

        $stocks = Stock::query()
            ->with(['product', 'warehouse', 'location'])
            ->forProduct($request->query('product_id'))
            ->location($request->query('location_id'))
            ->when($request->filled('warehouse_id'), fn($q) => $q->where('warehouse_id', $request->query('warehouse_id')))
            ->when($request->filled('category_id'), function ($q) use ($request) {
                $q->whereHas('product', fn($q) => $q->where('category_id', $request->query('category_id')));
            })
            ->when($request->boolean('low_stock'), fn($q) => $q->lowStock())
            ->when($request->filled('search'), function ($q) use ($request) {
                $term = $request->query('search');
                $q->whereHas('product', fn($pq) => $pq->search($term));
            })
            ->orderBy('product_id')
            ->orderBy('location_id')
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Daftar stok berhasil diambil.',
            'data' => StockResource::collection($stocks),
            'meta' => [
                'current_page' => $stocks->currentPage(),
                'last_page' => $stocks->lastPage(),
                'per_page' => $stocks->perPage(),
                'total' => $stocks->total(),
            ],
        ]);
    }

    public function summary($productId)
    {
        $product = Product::findOrFail($productId);

        $stocks = Stock::query()
            ->with(['product', 'warehouse', 'location'])
            ->forProduct($productId)
            ->orderBy('location_id')
            ->get();

        $summary = [
            'product_id' => $productId,
            'product' => $product,
            'total_quantity' => $stocks->sum('quantity'),
            'total_reserved' => $stocks->sum('reserved_quantity'),
            'total_available' => $stocks->sum(fn($s) => $s->available_quantity),
            'stocks' => $stocks,
        ];

        return response()->json([
            'success' => true,
            'message' => 'Ringkasan stok berhasil diambil.',
            'data' => new StockSummaryResource($summary)
        ]);
    }

    public function adjustment(AdjustStockRequest $request)
    {
        try {
            $stock = $this->stockService->adjust(
                productId: $request->validated('product_id'),
                locationId: $request->validated('location_id'),
                quantity: $request->validated('quantity'),
                reason: $request->validated('reason'),
                userId: $request->user()->id
            );

            return response()->json([
                'success' => true,
                'message' => 'Adjustment stok berhasil.',
                'data' => new StockResource($stock->load(['product', 'warehouse', 'location'])),
            ]);
        } catch (RuntimeException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422);
        }
    }
}
