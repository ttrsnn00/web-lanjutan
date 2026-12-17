<?php

namespace App\Models;

use App\Enums\ReportMetricCategory;
use DateTimeImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SalesSummaryReference extends Model
{
    use HasFactory;

    /**
     * @var array<int, string>
     */
    protected $fillable = [
        'label',
        'start_date',
        'end_date',
        'metric_categories',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'start_date' => 'date:Y-m-d',
            'end_date' => 'date:Y-m-d',
            'metric_categories' => 'array',
        ];
    }

    /**
     * @param  Builder<self>  $query
     * @param  array<string, mixed>  $filters
     * @return Builder<self>
     */
    public function scopeFilter(Builder $query, array $filters): Builder
    {
        $search = isset($filters['search']) ? trim((string) $filters['search']) : '';
        if ($search !== '') {
            $query->where(function (Builder $subQuery) use ($search): void {
                $subQuery->where('label', 'like', "%{$search}%");
                if (ctype_digit($search)) {
                    $subQuery->orWhere('id', (int) $search);
                }
            });
        }

        $metricCategory = isset($filters['metric_category']) ? trim((string) $filters['metric_category']) : '';
        if ($metricCategory !== '' && in_array($metricCategory, ReportMetricCategory::values(), true)) {
            $query->whereJsonContains('metric_categories', $metricCategory);
        }

        $startDateFrom = isset($filters['start_date_from']) ? trim((string) $filters['start_date_from']) : '';
        if ($startDateFrom !== '' && self::isValidDateString($startDateFrom)) {
            $query->whereDate('start_date', '>=', $startDateFrom);
        }

        $endDateTo = isset($filters['end_date_to']) ? trim((string) $filters['end_date_to']) : '';
        if ($endDateTo !== '' && self::isValidDateString($endDateTo)) {
            $query->whereDate('end_date', '<=', $endDateTo);
        }

        return $query;
    }

    /**
     * @return array<int, ReportMetricCategory>
     */
    public function metricEnums(): array
    {
        $raw = is_array($this->metric_categories) ? $this->metric_categories : [];
        $enums = [];

        foreach ($raw as $value) {
            if (! is_string($value)) {
                continue;
            }

            $enum = ReportMetricCategory::tryFrom($value);
            if ($enum !== null) {
                $enums[] = $enum;
            }
        }

        return $enums;
    }

    /**
     * @return array<int, array{value: string, label: string, is_available: bool}>
     */
    public function metricLabelItems(): array
    {
        return array_map(
            fn(ReportMetricCategory $metric): array => [
                'value' => $metric->value,
                'label' => $metric->label(),
                'is_available' => $metric->isDataAvailable(),
            ],
            $this->metricEnums(),
        );
    }

    /**
     * Menghitung nilai metrik secara dinamis tanpa menyimpan agregasi ke tabel master.
     *
     * @return array<int, array{
     *     key: string,
     *     label: string,
     *     description: string,
     *     value: int|null,
     *     is_available: bool,
     *     note: string|null
     * }>
     */
    public function resolveMetrics(?int $activeProductCount = null): array
    {
        $enums = $this->metricEnums();
        $needsProductCount = in_array(ReportMetricCategory::ACTIVE_PRODUCT_COUNT, $enums, true);

        if ($needsProductCount && $activeProductCount === null) {
            $activeProductCount = Product::query()
                ->where('is_active', true)
                ->count();
        }

        return array_map(
            function (ReportMetricCategory $metric) use ($activeProductCount): array {
                $value = $metric === ReportMetricCategory::ACTIVE_PRODUCT_COUNT
                    ? $activeProductCount
                    : null;

                return [
                    'key' => $metric->value,
                    'label' => $metric->label(),
                    'description' => $metric->description(),
                    'value' => $value,
                    'is_available' => $metric->isDataAvailable(),
                    'note' => $metric->unavailableNote(),
                ];
            },
            $enums,
        );
    }

    private static function isValidDateString(string $value): bool
    {
        $date = DateTimeImmutable::createFromFormat('!Y-m-d', $value);

        return $date !== false && $date->format('Y-m-d') === $value;
    }
}
