<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\SalesOrder\StoreSalesOrderRequest;
use App\Http\Resources\SalesOrderResource;
use App\Models\SalesOrder;
use App\Services\SalesOrderService;
use Illuminate\Http\Request;
use RuntimeException;

class SalesOrderController extends Controller
{
    public function __construct(private readonly SalesOrderService $soService) {}

    public function index(Request $request)
    {
        $perPage = min(max((int) $request->query('per_page', 15), 1), 100);

        $sos = SalesOrder::query()
            ->with(['customer', 'items.product', 'pickingList'])
            ->search($request->query('search'))
            ->withStatus($request->query('status'))
            ->orderByDesc('ordered_at')
            ->orderByDesc('id')
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Daftar Sales Order berhasil diambil.',
            'data' => SalesOrderResource::collection($sos),
            'meta' => [
                'current_page' => $sos->currentPage(),
                'last_page' => $sos->lastPage(),
                'per_page' => $sos->perPage(),
                'total' => $sos->total(),
            ],
        ]);
    }

    public function store(StoreSalesOrderRequest $request)
    {
        $so = $this->soService->create($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Sales Order berhasil dibuat.',
            'data' => new SalesOrderResource($so),
        ], 201);
    }

    public function show(SalesOrder $salesOrder)
    {
        $salesOrder->load(['customer', 'items.product', 'pickingList', 'shipment']);

        return response()->json([
            'success' => true,
            'message' => 'Detail Sales Order berhasil diambil.',
            'data' => new SalesOrderResource($salesOrder),
        ]);
    }

    public function confirm(SalesOrder $salesOrder)
    {
        try {
            $so = $this->soService->confirm($salesOrder);

            return response()->json([
                'success' => true,
                'message' => 'Sales Order berhasil di-confirm. Stok telah di-reservasi dan Picking List telah dibuat.',
                'data' => new SalesOrderResource($so),
            ]);
        } catch (RuntimeException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }
}
