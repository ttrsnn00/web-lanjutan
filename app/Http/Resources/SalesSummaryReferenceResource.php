<?php

namespace App\Http\Resources;

use App\Models\SalesSummaryReference;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin SalesSummaryReference
 */
class SalesSummaryReferenceResource extends JsonResource
{
    private bool $includeMetrics = false;

    public function withMetrics(): self
    {
        $this->includeMetrics = true;

        return $this;
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var SalesSummaryReference $reference */
        $reference = $this->resource;

        $payload = [
            'id' => $reference->id,
            'label' => $reference->label,
            'start_date' => $reference->start_date?->toDateString(),
            'end_date' => $reference->end_date?->toDateString(),
            'metric_categories' => $reference->metric_categories ?? [],
            'metric_labels' => $reference->metricLabelItems(),
            'created_at' => $reference->created_at?->toISOString(),
            'updated_at' => $reference->updated_at?->toISOString(),
        ];

        if ($this->includeMetrics) {
            $payload['metrics'] = $reference->resolveMetrics();
        }

        return $payload;
    }
}
