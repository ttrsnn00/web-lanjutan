<?php

namespace App\Http\Controllers\Api;

use App\Enums\ReportMetricCategory;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSalesSummaryReferenceRequest;
use App\Http\Requests\UpdateSalesSummaryReferenceRequest;
use App\Http\Resources\SalesSummaryReferenceResource;
use App\Models\Product;
use App\Models\SalesSummaryReference;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class SalesSummaryReferenceApiController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', SalesSummaryReference::class);

        $perPage = min(max((int) $request->integer('per_page', 10), 1), 100);

        $paginator = SalesSummaryReference::query()
            ->filter($request->only(['search', 'metric_category', 'start_date_from', 'end_date_to']))
            ->latest('id')
            ->paginate($perPage)
            ->withQueryString();

        $activeProductCount = Product::query()
            ->where('is_active', true)
            ->count();

        return SalesSummaryReferenceResource::collection($paginator)
            ->additional([
                'meta_summary' => [
                    'active_product_count' => $activeProductCount,
                ],
            ]);
    }

    public function metricOptions(): JsonResponse
    {
        Gate::authorize('viewAny', SalesSummaryReference::class);

        return response()->json([
            'data' => ReportMetricCategory::options(),
        ]);
    }

    public function store(StoreSalesSummaryReferenceRequest $request): JsonResponse
    {
        $reference = SalesSummaryReference::create($request->validated());

        return (new SalesSummaryReferenceResource($reference))
            ->withMetrics()
            ->additional([
                'message' => 'Acuan laporan berhasil ditambahkan.',
            ])
            ->response()
            ->setStatusCode(201);
    }

    public function show(SalesSummaryReference $salesSummaryReference): SalesSummaryReferenceResource
    {
        Gate::authorize('view', $salesSummaryReference);

        return (new SalesSummaryReferenceResource($salesSummaryReference))
            ->withMetrics();
    }

    public function update(
        UpdateSalesSummaryReferenceRequest $request,
        SalesSummaryReference $salesSummaryReference,
    ): SalesSummaryReferenceResource {
        $salesSummaryReference->update($request->validated());

        return (new SalesSummaryReferenceResource($salesSummaryReference))
            ->withMetrics()
            ->additional([
                'message' => 'Acuan laporan berhasil diperbarui.',
            ]);
    }

    public function destroy(SalesSummaryReference $salesSummaryReference): JsonResponse
    {
        Gate::authorize('delete', $salesSummaryReference);

        $salesSummaryReference->delete();

        return response()->json([
            'message' => 'Acuan laporan berhasil dihapus.',
        ]);
    }

    public function bulkDelete(Request $request): JsonResponse
    {
        Gate::authorize('bulkDelete', SalesSummaryReference::class);

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['required', 'integer', 'exists:sales_summary_references,id'],
        ], [
            'ids.required' => 'Pilih minimal satu acuan laporan untuk dihapus.',
            'ids.min' => 'Pilih minimal satu acuan laporan untuk dihapus.',
            'ids.*.exists' => 'Terdapat data acuan laporan yang tidak ditemukan.',
        ]);

        $deletedCount = SalesSummaryReference::query()
            ->whereIn('id', $validated['ids'])
            ->delete();

        return response()->json([
            'message' => "{$deletedCount} acuan laporan berhasil dihapus.",
            'deleted_count' => $deletedCount,
        ]);
    }
}
