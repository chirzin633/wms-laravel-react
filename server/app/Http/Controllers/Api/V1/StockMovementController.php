<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\StockMovementResource;
use App\Models\StockMovement;
use Illuminate\Http\Request;

class StockMovementController extends Controller
{
    public function index(Request $request)
    {
        $perPage = min(max((int) $request->query('per_page', 15), 1), 100);

        $request->validate([
            'type' => ['nullable', 'in:in,out,adjustment,transfer'],
            'from' => ['nullable', 'date'],
            'to'   => ['nullable', 'date', 'after_or_equal:from'],
        ]);

        $movements = StockMovement::query()
            ->with(['product', 'location', 'creator'])
            ->when($request->filled('product_id'), fn($q) => $q->where('product_id', $request->query('product_id')))
            ->when($request->filled('type'), fn($q) => $q->where('type', $request->query('type')))
            ->when($request->filled('created_by'), fn($q) => $q->where('created_by', $request->query('created_by')))
            ->when($request->filled('from'), fn($q) => $q->whereDate('created_at', '>=', $request->query('from')))
            ->when($request->filled('to'), fn($q) => $q->whereDate('created_at', '<=', $request->query('to')))
            ->orderByDesc('created_at')
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Riwayat pergerakan stok berhasil diambil.',
            'data' => StockMovementResource::collection($movements),
            'meta' => [
                'current_page' => $movements->currentPage(),
                'last_page' => $movements->lastPage(),
                'per_page' => $movements->perPage(),
                'total' => $movements->total(),
            ]
        ]);
    }
}
