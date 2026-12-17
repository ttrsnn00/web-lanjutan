<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DashboarController;
use App\Http\Controllers\Api\SalesSummaryReferenceApiController;

// Public Routes (Tanpa Auth)
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected Routes (Wajib Mengirimkan Bearer Token)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::name('api.')->group(function () {
        Route::get('sales-summary-references/metric-options', [SalesSummaryReferenceApiController::class, 'metricOptions'])
            ->name('sales-summary-references.metric-options');
        Route::delete('sales-summary-references/bulk-delete', [SalesSummaryReferenceApiController::class, 'bulkDelete'])
            ->name('sales-summary-references.bulk-delete');
        Route::apiResource('sales-summary-references', SalesSummaryReferenceApiController::class);
    });

    Route::get('/dashboard', [DashboarController::class, 'index']);
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/search', [CategoryController::class, 'search']);


    Route::post('/logout', [AuthController::class, 'logout']);
});
