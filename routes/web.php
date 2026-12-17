<?php

use App\Http\Controllers\SalesSummaryReferenceController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\TestController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\PaymentMethodController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\TaxController;
use App\Http\Controllers\UnitController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');
Route::get('/test', function () {
    echo 'test';
});
Route::get('/test2', [TestController::class, 'index'])
    ->name('test2');
Route::resource('homes', HomeController::class);

Route::middleware(['auth', 'verified'])->group(function () {
    Route::delete('sales-summary-references/bulk-delete', [SalesSummaryReferenceController::class, 'bulkDelete'])
        ->name('sales-summary-references.bulk-delete');
    Route::resource('sales-summary-references', SalesSummaryReferenceController::class);
    Route::delete('users/bulk-delete', [UserController::class, 'bulkDelete'])
        ->name('users.bulk-delete');
    Route::delete('categories/bulk-delete', [CategoryController::class, 'bulkDelete'])
        ->name('categories.bulk-delete');
    Route::resource('categories', CategoryController::class);

    Route::delete('products/bulk-delete', [ProductController::class, 'bulkDelete'])
        ->name('products.bulk-delete');
    Route::resource('products', ProductController::class);

    Route::inertia('dashboard', 'dashboard')->name('dashboard');
    Route::resource('categories', CategoryController::class)->except(['show']);
    Route::resource('units', UnitController::class)->except(['show']);
    Route::resource('taxes', TaxController::class)->except(['show']);
    Route::patch('payment-methods/{payment_method}/toggle-active', [PaymentMethodController::class, 'toggleActive'])
        ->name('payment-methods.toggle-active');
    Route::resource('payment-methods', PaymentMethodController::class)->except(['show']);
    Route::resource('products', ProductController::class)->except(['show']);
    Route::resource('users', UserController::class);
});

require __DIR__ . '/settings.php';
