<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Location\StoreLocationRequest;
use App\Http\Requests\Location\UpdateLocationRequest;
use App\Http\Resources\LocationResource;
use App\Models\Location;
use App\Models\Warehouse;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    public function index(Request $request, Warehouse $warehouse)
    {
        $perPage = min(max((int) $request->query('per_page', 15), 1), 100);

        $locations = Location::query()
            ->with('warehouse')
            ->where('warehouse_id', $warehouse->id)
            ->search($request->query('search'))
            ->ofType($request->query('type'))
            ->orderBy('code')
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Daftar lokasi berhasil diambil.',
            'data' => LocationResource::collection($locations),
            'meta' => [
                'current_page' => $locations->currentPage(),
                'last_page'    => $locations->lastPage(),
                'per_page'     => $locations->perPage(),
                'total'        => $locations->total(),
            ]
        ]);
    }

    public function store(StoreLocationRequest $request, Warehouse $warehouse)
    {
        $validated = $request->validated();
        $validated['warehouse_id'] = $warehouse->id;

        $location = Location::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Lokasi berhasil dibuat.',
            'data' => new LocationResource($location->load('warehouse'))
        ], 201);
    }

    public function show(Location $location)
    {
        $location->load('warehouse');

        return response()->json([
            'success' => true,
            'message' => 'Detail lokasi berhasil diambil.',
            'data'    => new LocationResource($location),
        ]);
    }

    public function update(UpdateLocationRequest $request, Location $location)
    {
        $location->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Lokasi berhasil diperbarui.',
            'data'    => new LocationResource($location->load('warehouse')),
        ]);
    }

    public function destroy(Location $location)
    {
        if ($location->stocks()->where('quantity', '>', 0)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Lokasi tidak dapat dihapus karena masih memiliki stok.',
            ], 422);
        }

        $location->delete();

        return response()->json([
            'success' => true,
            'message' => 'Lokasi berhasil dihapus.',
        ]);
    }

    public function lookup(Request $request)
    {
        $request->validate([
            'code' => ['required', 'string', 'max:50']
        ]);

        $term = addcslashes(trim($request->query('code')), '%_\\');

        $location = Location::query()
            ->with('warehouse')
            ->where('code', 'ilike', $term)
            ->first();

        if (!$location) {
            return response()->json([
                'success' => false,
                'message' => 'Lokasi tidak ditemukan.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Lokasi berhasil ditemukan.',
            'data' => new LocationResource($location)
        ]);
    }
}
