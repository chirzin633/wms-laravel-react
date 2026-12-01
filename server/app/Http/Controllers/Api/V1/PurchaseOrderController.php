<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\PurchaseOrder\StorePurchaseOrderRequest;
use App\Http\Resources\PurchaseOrderResource;
use App\Models\PurchaseOrder;
use App\Services\PurchaseOrderService;
use Illuminate\Http\Request;
use RuntimeException;

class PurchaseOrderController extends Controller
{
    public function __construct(private readonly PurchaseOrderService $poService) {}

    public function index(Request $request)
    {
        $perPage = min(max((int) $request->query('per_page', 15), 1), 100);

        $pos = PurchaseOrder::query()
            ->with(['supplier', 'items.product'])
            ->search($request->query('search'))
            ->withStatus($request->query('status'))
            ->orderByDesc('ordered_at')
            ->orderByDesc('id')
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Daftar Purchase Order berhasil diambil.',
            'data' => PurchaseOrderResource::collection($pos),
            'meta' => [
                'current_page' => $pos->currentPage(),
                'last_page' => $pos->lastPage(),
                'per_page' => $pos->perPage(),
                'total' => $pos->total(),
            ]
        ]);
    }

    public function store(StorePurchaseOrderRequest $request)
    {
        $po = $this->poService->create($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Purchase Order berhasil dibuat.',
            'data' => new PurchaseOrderResource($po),
        ], 201);
    }

    public function show(PurchaseOrder $purchaseOrder)
    {
        $purchaseOrder->load(['supplier', 'items.product']);

        return response()->json([
            'success' => true,
            'message' => 'Detail Purchase Order berhasil diambil.',
            'data'    => new PurchaseOrderResource($purchaseOrder),
        ]);
    }

    public function approve(Request $request, PurchaseOrder $purchaseOrder)
    {
        try {
            $po = $this->poService->approve($purchaseOrder);

            return response()->json([
                'success' => true,
                'message' => 'Purchase Order berhasil di-approve.',
                'data' => new PurchaseOrderResource($po),
            ]);
        } catch (RuntimeException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }
}
