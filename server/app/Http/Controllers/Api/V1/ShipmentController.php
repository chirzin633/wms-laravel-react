<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shipment\StoreShipmentRequest;
use App\Http\Resources\ShipmentResource;
use App\Models\Shipment;
use App\Services\ShipmentService;
use Illuminate\Http\Request;
use RuntimeException;

class ShipmentController extends Controller
{
    public function __construct(private readonly ShipmentService $shipmentService) {}

    public function index(Request $request)
    {
        $perPage = min(max((int) $request->query('per_page', 15), 1), 100);

        $shipments = Shipment::query()
            ->with(['salesOrder.customer', 'creator'])
            ->search($request->query('search'))
            ->orderByDesc('shipped_at')
            ->orderByDesc('id')
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Daftar shipment berhasil diambil.',
            'data' => ShipmentResource::collection($shipments),
            'meta' => [
                'current_page' => $shipments->currentPage(),
                'last_page' => $shipments->lastPage(),
                'per_page' => $shipments->perPage(),
                'total' => $shipments->total(),
            ],
        ]);
    }

    public function show(Shipment $shipment)
    {
        $shipment->load(['salesOrder.customer', 'salesOrder.items.product', 'creator']);

        return response()->json([
            'success' => true,
            'message' => 'Detail shipment berhasil diambil.',
            'data' => new ShipmentResource($shipment),
        ]);
    }

    public function store(StoreShipmentRequest $request)
    {
        try {
            $shipment = $this->shipmentService->ship(
                validated: $request->validated(),
                userId: $request->user()->id,
            );

            return response()->json([
                'success' => true,
                'message' => 'Shipment berhasil dibuat. Stok telah dikurangi dan Sales Order telah dikirim.',
                'data'    => new ShipmentResource($shipment),
            ], 201);
        } catch (RuntimeException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }
}
