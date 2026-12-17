<?php

namespace App\Http\Requests;

use App\Enums\ReportMetricCategory;
use App\Models\SalesSummaryReference;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSalesSummaryReferenceRequest extends FormRequest
{
    public function authorize(): bool
    {
        $reference = $this->route('sales_summary_reference');

        return $reference instanceof SalesSummaryReference
            && ($this->user()?->can('update', $reference) ?? false);
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('label')) {
            $label = trim((string) $this->input('label'));
            $this->merge([
                'label' => $label === '' ? null : $label,
            ]);
        }
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'label' => ['nullable', 'string', 'max:150'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'metric_categories' => ['required', 'array', 'min:1'],
            'metric_categories.*' => ['required', 'string', Rule::enum(ReportMetricCategory::class), 'distinct'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'label.max' => 'Label laporan maksimal 150 karakter.',
            'start_date.required' => 'Tanggal mulai wajib diisi.',
            'start_date.date' => 'Format tanggal mulai tidak valid.',
            'end_date.required' => 'Tanggal akhir wajib diisi.',
            'end_date.date' => 'Format tanggal akhir tidak valid.',
            'end_date.after_or_equal' => 'Tanggal akhir harus sama dengan atau setelah tanggal mulai.',
            'metric_categories.required' => 'Pilih minimal satu kategori metrik.',
            'metric_categories.array' => 'Kategori metrik harus berupa daftar pilihan.',
            'metric_categories.min' => 'Pilih minimal satu kategori metrik.',
            'metric_categories.*.enum' => 'Terdapat kategori metrik yang tidak valid.',
            'metric_categories.*.distinct' => 'Kategori metrik tidak boleh duplikat.',
        ];
    }
}
