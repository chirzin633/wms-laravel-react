<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\CustomerController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\GoodsReceiptController;
use App\Http\Controllers\Api\V1\LocationController;
use App\Http\Controllers\Api\V1\PickingListController;
use App\Http\Controllers\Api\V1\ProductController;
use App\Http\Controllers\Api\V1\PurchaseOrderController;
use App\Http\Controllers\Api\V1\SalesOrderController;
use App\Http\Controllers\Api\V1\ShipmentController;
use App\Http\Controllers\Api\V1\StockController;
use App\Http\Controllers\Api\V1\StockMovementController;
use App\Http\Controllers\Api\V1\SupplierController;
use App\Http\Controllers\Api\V1\WarehouseController;
use Illuminate\Support\Facades\Route;


Route::prefix('v1')->group(function () {
    // Public
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

    // Protected
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        // Categories
        Route::apiResource('categories', CategoryController::class)->only(['index', 'show']);
        Route::apiResource('categories', CategoryController::class)->only(['store', 'update', 'destroy'])->middleware('role:admin');

        // Product
        Route::get('/products', [ProductController::class, 'index']);
        Route::get('/products/lookup', [ProductController::class, 'lookup']);
        Route::get('/products/{product}', [ProductController::class, 'show']);
        Route::get('/products/{product}/qr', [ProductController::class, 'qr']);
        Route::post('/products', [ProductController::class, 'store'])->middleware('role:admin');
        Route::put('/products/{product}', [ProductController::class, 'update'])->middleware('role:admin');
        Route::delete('/products/{product}', [ProductController::class, 'destroy'])->middleware('role:admin');

        // Warehouse
        Route::get('/warehouses', [WarehouseController::class, 'index']);
        Route::get('/warehouses/{warehouse}', [WarehouseController::class, 'show']);
        Route::get('/warehouses/{warehouse}/locations', [LocationController::class, 'index']);
        Route::post('/warehouses/{warehouse}/locations', [LocationController::class, 'store'])->middleware('role:admin');

        // Location
        Route::get('/locations/lookup', [LocationController::class, 'lookup']);
        Route::get('/locations/{location}', [LocationController::class, 'show']);
        Route::put('/locations/{location}', [LocationController::class, 'update'])->middleware('role:admin');
        Route::delete('/locations/{location}', [LocationController::class, 'destroy'])->middleware('role:admin');

        // Suppliers
        Route::apiResource('suppliers', SupplierController::class)->only('index', 'show');
        Route::apiResource('suppliers', SupplierController::class)->only('store', 'update', 'destroy')->middleware('role:admin');

        // Customer
        Route::apiResource('customers', CustomerController::class)->only('index', 'show');
        Route::apiResource('customers', CustomerController::class)->only('store', 'update', 'destroy')->middleware('role:admin');

        // Inventory
        Route::post('/stocks/adjustment', [StockController::class, 'adjustment'])->middleware('role:admin');
        Route::get('/stocks', [StockController::class, 'index']);
        Route::get('/stocks/{product_id}/summary', [StockController::class, 'summary']);
        Route::get('/stock-movements', [StockMovementController::class, 'index']);

        // Purchase Order
        Route::get('/purchase-orders', [PurchaseOrderController::class, 'index']);
        Route::post('/purchase-orders', [PurchaseOrderController::class, 'store'])->middleware('role:staff');
        Route::get('/purchase-orders/{purchaseOrder}', [PurchaseOrderController::class, 'show']);
        Route::post('/purchase-orders/{purchaseOrder}/approve', [PurchaseOrderController::class, 'approve'])->middleware('role:admin');

        // Goods Receipt
        Route::get('/goods-receipts', [GoodsReceiptController::class, 'index']);
        Route::post('/goods-receipts', [GoodsReceiptController::class, 'store'])->middleware('role:staff');

        // Sales Orders
        Route::get('/sales-orders', [SalesOrderController::class, 'index']);
        Route::post('/sales-orders', [SalesOrderController::class, 'store'])->middleware('role:staff');
        Route::get('/sales-orders/{salesOrder}', [SalesOrderController::class, 'show']);
        Route::post('/sales-orders/{salesOrder}/confirm', [SalesOrderController::class, 'confirm'])->middleware('role:staff');

        // Picking List
        Route::get('/sales-orders/{salesOrder}/picking-list', [PickingListController::class, 'show']);
        Route::post('/picking-lists/{pickingList}/pick', [PickingListController::class, 'pick'])->middleware('role:staff');

        // Shipments
        Route::get('/shipments', [ShipmentController::class, 'index']);
        Route::get('/shipments/{shipment}', [ShipmentController::class, 'show']);
        Route::post('/shipments', [ShipmentController::class, 'store'])->middleware('role:staff');

        // Dashboard
        Route::get('/dashboard', [DashboardController::class, 'index']);
    });
});