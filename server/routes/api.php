<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CategoryController;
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
    });
});
