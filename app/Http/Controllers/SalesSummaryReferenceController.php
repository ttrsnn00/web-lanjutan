<?php

namespace App\Http\Controllers;

use App\Enums\ReportMetricCategory;
use App\Http\Requests\StoreSalesSummaryReferenceRequest;
use App\Http\Requests\UpdateSalesSummaryReferenceRequest;
use App\Models\SalesSummaryReference;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class SalesSummaryReferenceController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', SalesSummaryReference::class);

        $filters = [
            'search' => trim((string) $request->input('search', '')),
            'metric_category' => trim((string) $request->input('metric_category', '')),
            'start_date_from' => trim((string) $request->input('start_date_from', '')),
            'end_date_to' => trim((string) $request->input('end_date_to', '')),
        ];

        $references = SalesSummaryReference::query()
            ->filter($filters)
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('sales-summary-references/index', [
            'references' => $references,
            'filters' => $filters,
            'metricOptions' => ReportMetricCategory::options(),
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', SalesSummaryReference::class);

        return Inertia::render('sales-summary-references/create', [
            'metricOptions' => ReportMetricCategory::options(),
        ]);
    }

    public function store(StoreSalesSummaryReferenceRequest $request): RedirectResponse
    {
        SalesSummaryReference::create($request->validated());

        return to_route('sales-summary-references.index')
            ->with('success', 'Acuan laporan berhasil ditambahkan.');
    }

    public function show(SalesSummaryReference $salesSummaryReference): Response
    {
        Gate::authorize('view', $salesSummaryReference);

        return Inertia::render('sales-summary-references/show', [
            'reference' => $salesSummaryReference,
            'metrics' => $salesSummaryReference->resolveMetrics(),
            'metricOptions' => ReportMetricCategory::options(),
        ]);
    }

    public function edit(SalesSummaryReference $salesSummaryReference): Response
    {
        Gate::authorize('update', $salesSummaryReference);

        return Inertia::render('sales-summary-references/edit', [
            'reference' => $salesSummaryReference,
            'metricOptions' => ReportMetricCategory::options(),
        ]);
    }

    public function update(
        UpdateSalesSummaryReferenceRequest $request,
        SalesSummaryReference $salesSummaryReference,
    ): RedirectResponse {
        $salesSummaryReference->update($request->validated());

        return to_route('sales-summary-references.index')
            ->with('success', 'Acuan laporan berhasil diperbarui.');
    }

    public function destroy(SalesSummaryReference $salesSummaryReference): RedirectResponse
    {
        Gate::authorize('delete', $salesSummaryReference);

        $salesSummaryReference->delete();

        return to_route('sales-summary-references.index')
            ->with('success', 'Acuan laporan berhasil dihapus.');
    }

    public function bulkDelete(Request $request): RedirectResponse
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

        return to_route('sales-summary-references.index')
            ->with('success', "{$deletedCount} acuan laporan berhasil dihapus.");
    }
}
