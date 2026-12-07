<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\WarehouseResource;
use App\Models\Warehouse;
use Illuminate\Http\Request;

class WarehouseController extends Controller
{
    public function index(Request $request)
    {
        $perPage = min(max((int) $request->query('per_page', 15), 1), 100);

        $warehouses = Warehouse::query()
            ->search($request->query('search'))
            ->orderBy('name')
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Daftar gudang berhasil diambil.',
            'data' => WarehouseResource::collection($warehouses),
            'meta' => [
                'current_page' => $warehouses->currentPage(),
                'last_page'    => $warehouses->lastPage(),
                'per_page'     => $warehouses->perPage(),
                'total'        => $warehouses->total(),
            ]
        ]);
    }

    public function show(Warehouse $warehouse)
    {
        $warehouse->loadCount('locations');

        return response()->json([
            'success' => true,
            'message' => 'Detail gudang berhasil diambil.',
            'data'    => new WarehouseResource($warehouse),
        ]);
    }
}