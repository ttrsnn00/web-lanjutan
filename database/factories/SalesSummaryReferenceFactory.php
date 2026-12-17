<?php

namespace Database\Factories;

use App\Enums\ReportMetricCategory;
use App\Models\SalesSummaryReference;
use Carbon\Carbon;
use DateTimeInterface;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SalesSummaryReference>
 */
class SalesSummaryReferenceFactory extends Factory
{
    protected $model = SalesSummaryReference::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $start = Carbon::instance($this->faker->dateTimeBetween('-3 months', '-7 days'))->startOfDay();

        return [
            'label' => $this->faker->optional()->words(3, true),
            'start_date' => $start->toDateString(),
            'end_date' => function (array $attributes): string {
                $rawStart = $attributes['start_date'];
                $startDate = $rawStart instanceof DateTimeInterface
                    ? Carbon::instance($rawStart)
                    : Carbon::parse((string) $rawStart);

                return $startDate
                    ->copy()
                    ->addDays($this->faker->numberBetween(0, 30))
                    ->toDateString();
            },
            'metric_categories' => $this->faker->randomElements(
                ReportMetricCategory::values(),
                $this->faker->numberBetween(1, count(ReportMetricCategory::values())),
            ),
        ];
    }
}
