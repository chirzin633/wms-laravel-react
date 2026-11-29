<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\ProductController;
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
    });
});
