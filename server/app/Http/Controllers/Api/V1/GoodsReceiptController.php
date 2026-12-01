<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\GoodsReceipt\StoreGoodsReceiptRequest;
use App\Http\Resources\GoodsReceiptResource;
use App\Models\GoodsReceipt;
use App\Services\GoodsReceiptService;
use Illuminate\Http\Request;
use RuntimeException;

class GoodsReceiptController extends Controller
{
    public function __construct(private readonly GoodsReceiptService $grService) {}

    public function index(Request $request)
    {
        $perPage = min(max((int) $request->query('per_page', 15), 1), 100);

        $receipts = GoodsReceipt::query()
            ->with(['purchaseOrder', 'receiver', 'items.product', 'items.location'])
            ->when($request->filled('purchase_order_id'), fn($q) => $q->where('purchase_order_id', $request->query('purchase_order_id')))
            ->orderByDesc('received_at')
            ->orderByDesc('id')
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Daftar Goods Receipt berhasil diambil.',
            'data' => GoodsReceiptResource::collection($receipts),
            'meta' => [
                'current_page' => $receipts->currentPage(),
                'last_page' => $receipts->lastPage(),
                'per_page' => $receipts->perPage(),
                'total' => $receipts->total(),
            ]
        ]);
    }

    public function store(StoreGoodsReceiptRequest $request)
    {
        try {
            $gr = $this->grService->receive(
                validated: $request->validated(),
                userId: $request->user()->id
            );

            return response()->json([
                'success' => true,
                'message' => 'Barang berhasil diterima dan disimpan ke rak.',
                'data'    => new GoodsReceiptResource($gr),
            ], 201);
        } catch (RuntimeException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }
}
