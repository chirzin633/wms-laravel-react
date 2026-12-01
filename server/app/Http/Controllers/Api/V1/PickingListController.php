<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\PickingList\PickItemsRequest;
use App\Http\Resources\PickingListResource;
use App\Models\PickingList;
use App\Services\PickingService;
use Illuminate\Http\Request;
use RuntimeException;

class PickingListController extends Controller
{

    public function __construct(private readonly PickingService $pickingService) {}

    public function show(Request $request, $salesOrderId)
    {
        $pickingList = PickingList::query()
            ->with(['salesOrder', 'assignee', 'items.product', 'items.location'])
            ->where('sales_order_id', $salesOrderId)
            ->firstOrFail();

        // Urutkan items per lokasi
        $pickingList->setRelation(
            'items',
            $pickingList->items->sortBy(fn($item) => $item->location->code)->values()
        );

        return response()->json([
            'success' => true,
            'message' => 'Picking List berhasil diambil.',
            'data'    => new PickingListResource($pickingList),
        ]);
    }

    public function pick(PickItemsRequest $request, PickingList $pickingList)
    {
        try {
            $pl = $this->pickingService->pick(
                pickingList: $pickingList,
                pickItems: $request->validated('items'),
                userId: $request->user()->id
            );

            return response()->json([
                'success' => true,
                'message' => 'Picking berhasil diproses.',
                'data'    => new PickingListResource($pl)
            ]);
        } catch (RuntimeException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }
}
