<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\DashboardService;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __construct(private readonly DashboardService $dashboardService) {}

    public function index(Request $request)
    {
        $days = min(max((int) $request->query('days', 7), 1), 30);

        $data = $this->dashboardService->getData($days);

        return response()->json([
            'success' => true,
            'message' => 'Dashboard berhasil diambil.',
            'data' => $data
        ]);
    }
}
