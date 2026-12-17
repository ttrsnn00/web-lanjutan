import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AppLayout from "@/layouts/app-layout";
import type { BreadcrumbItem } from "@/types";
import {
    getMetricCategoryValidationError,
    type ReportMetricCategory,
    type ReportMetricOption,
    type SalesSummaryReference,
    type SalesSummaryReferenceFormData,
} from "@/types/reporting";
import { Head, Link, useForm } from "@inertiajs/react";
import { ArrowLeft } from "lucide-react";
import type { FormEvent } from "react";

interface Props {
    reference: SalesSummaryReference;
    metricOptions: ReportMetricOption[];
}

export default function SalesSummaryReferenceEdit({
    reference,
    metricOptions,
}: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: "Acuan Laporan",
            href: "/sales-summary-references",
        },
        {
            title: reference.label || `#${reference.id}`,
            href: `/sales-summary-references/${reference.id}`,
        },
        {
            title: "Edit",
            href: `/sales-summary-references/${reference.id}/edit`,
        },
    ];

    const { data, setData, put, processing, errors } =
        useForm<SalesSummaryReferenceFormData>({
            label: reference.label ?? "",
            start_date: reference.start_date,
            end_date: reference.end_date,
            metric_categories: reference.metric_categories,
        });

    const metricError = getMetricCategoryValidationError(
        errors as Record<string, string | undefined>,
    );

    const toggleMetric = (
        value: ReportMetricCategory,
        checked: boolean | "indeterminate",
    ) => {
        if (checked === true) {
            if (!data.metric_categories.includes(value)) {
                setData("metric_categories", [
                    ...data.metric_categories,
                    value,
                ]);
            }
            return;
        }

        setData(
            "metric_categories",
            data.metric_categories.filter((item) => item !== value),
        );
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        put(`/sales-summary-references/${reference.id}`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Acuan #${reference.id}`} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex items-center gap-3">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/sales-summary-references">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Edit Acuan Laporan #{reference.id}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Perbarui label, rentang tanggal, atau kategori
                            metrik acuan.
                        </p>
                    </div>
                </div>

                <Card className="max-w-3xl">
                    <CardHeader>
                        <CardTitle>Parameter Acuan Laporan</CardTitle>
                        <CardDescription>
                            Perubahan parameter akan langsung memengaruhi hasil
                            tampilan ringkasan di halaman detail dan API.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="label">Label (Opsional)</Label>
                                <Input
                                    id="label"
                                    value={data.label}
                                    onChange={(e) =>
                                        setData("label", e.target.value)
                                    }
                                    placeholder="Contoh: Laporan Bulanan Desember 2026"
                                    maxLength={150}
                                />
                                {errors.label && (
                                    <p className="text-sm text-destructive">
                                        {errors.label}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="start_date">
                                        Tanggal Mulai
                                    </Label>
                                    <Input
                                        id="start_date"
                                        type="date"
                                        value={data.start_date}
                                        onChange={(e) =>
                                            setData(
                                                "start_date",
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    {errors.start_date && (
                                        <p className="text-sm text-destructive">
                                            {errors.start_date}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="end_date">
                                        Tanggal Akhir
                                    </Label>
                                    <Input
                                        id="end_date"
                                        type="date"
                                        value={data.end_date}
                                        onChange={(e) =>
                                            setData("end_date", e.target.value)
                                        }
                                        min={data.start_date || undefined}
                                        required
                                    />
                                    {errors.end_date && (
                                        <p className="text-sm text-destructive">
                                            {errors.end_date}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-3">
                                <Label>Kategori Metrik</Label>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {metricOptions.map((option) => {
                                        const isChecked =
                                            data.metric_categories.includes(
                                                option.value,
                                            );
                                        return (
                                            <label
                                                key={option.value}
                                                htmlFor={`metric-${option.value}`}
                                                className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                                            >
                                                <Checkbox
                                                    id={`metric-${option.value}`}
                                                    checked={isChecked}
                                                    onCheckedChange={(
                                                        checked,
                                                    ) =>
                                                        toggleMetric(
                                                            option.value,
                                                            checked,
                                                        )
                                                    }
                                                    className="mt-0.5"
                                                />
                                                <div className="space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-sm font-medium leading-none">
                                                            {option.label}
                                                        </span>
                                                        <Badge
                                                            variant={
                                                                option.is_available
                                                                    ? "default"
                                                                    : "outline"
                                                            }
                                                            className="text-[11px]"
                                                        >
                                                            {option.is_available
                                                                ? "Data Live"
                                                                : "Menunggu Orders"}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">
                                                        {option.description}
                                                    </p>
                                                </div>
                                            </label>
                                        );
                                    })}
                                </div>
                                {metricError && (
                                    <p className="text-sm text-destructive">
                                        {metricError}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center gap-3">
                                <Button type="submit" disabled={processing}>
                                    {processing
                                        ? "Menyimpan..."
                                        : "Simpan Perubahan"}
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link
                                        href={`/sales-summary-references/${reference.id}`}
                                    >
                                        Batal
                                    </Link>
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
