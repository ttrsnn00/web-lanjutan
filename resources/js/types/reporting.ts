import type { SelectOption } from "./catalog";

export type ReportMetricCategory =
    | "total_revenue"
    | "completed_order_count"
    | "pending_order_count"
    | "active_product_count";

export const REPORT_METRIC_CATEGORY_VALUES: readonly ReportMetricCategory[] = [
    "total_revenue",
    "completed_order_count",
    "pending_order_count",
    "active_product_count",
];

export interface ReportMetricOption extends SelectOption<ReportMetricCategory> {
    description: string;
    is_available: boolean;
}

export interface SalesSummaryReference {
    id: number;
    label: string | null;
    start_date: string;
    end_date: string;
    metric_categories: ReportMetricCategory[];
    created_at: string;
    updated_at: string;
}

export interface ComputedReportMetric {
    key: ReportMetricCategory;
    label: string;
    description: string;
    value: number | null;
    is_available: boolean;
    note: string | null;
}

export interface SalesSummaryReferenceFilters {
    search: string;
    metric_category: string;
    start_date_from: string;
    end_date_to: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedSalesSummaryReferences {
    data: SalesSummaryReference[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
}

export interface SalesSummaryReferenceFormData {
    label: string;
    start_date: string;
    end_date: string;
    metric_categories: ReportMetricCategory[];
}

export function getReportMetricLabel(metric: ReportMetricCategory): string {
    switch (metric) {
        case "total_revenue":
            return "Total Pendapatan";
        case "completed_order_count":
            return "Jumlah Pesanan Selesai";
        case "pending_order_count":
            return "Jumlah Pesanan Menunggu";
        case "active_product_count":
            return "Jumlah Produk Aktif";
    }
}

export function isReportMetricAvailable(metric: ReportMetricCategory): boolean {
    return metric === "active_product_count";
}

export function getReportMetricBadgeProps(metric: ReportMetricCategory): {
    variant: "default" | "secondary" | "outline";
    className?: string;
} {
    switch (metric) {
        case "active_product_count":
            return {
                variant: "default",
                className:
                    "bg-emerald-600 text-white hover:bg-emerald-600/90 dark:bg-emerald-700",
            };
        case "total_revenue":
            return {
                variant: "secondary",
                className:
                    "bg-sky-500/20 text-sky-800 dark:bg-sky-500/25 dark:text-sky-300",
            };
        case "completed_order_count":
            return {
                variant: "secondary",
                className:
                    "bg-indigo-500/20 text-indigo-800 dark:bg-indigo-500/25 dark:text-indigo-300",
            };
        case "pending_order_count":
            return {
                variant: "outline",
                className:
                    "border-amber-500/50 text-amber-800 dark:border-amber-400/40 dark:text-amber-300",
            };
    }
}

export function formatReportDate(dateString: string): string {
    const parsed = new Date(`${dateString}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) {
        return dateString;
    }

    return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(parsed);
}

export function getMetricCategoryValidationError(
    errors: Record<string, string | undefined>,
): string | undefined {
    if (errors.metric_categories) {
        return errors.metric_categories;
    }

    const nestedKey = Object.keys(errors).find((key) =>
        key.startsWith("metric_categories."),
    );

    return nestedKey ? errors[nestedKey] : undefined;
}