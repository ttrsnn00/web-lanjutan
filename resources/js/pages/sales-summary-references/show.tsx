import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import AppLayout from "@/layouts/app-layout";
import type { BreadcrumbItem } from "@/types";
import {
    formatReportDate,
    getReportMetricBadgeProps,
    type ComputedReportMetric,
    type SalesSummaryReference,
} from "@/types/reporting";
import { Head, Link } from "@inertiajs/react";
import { ArrowLeft, Calendar, Clock, Pencil } from "lucide-react";

interface Props {
    reference: SalesSummaryReference;
    metrics: ComputedReportMetric[];
}

export default function SalesSummaryReferenceShow({
    reference,
    metrics,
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
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={reference.label || `Acuan Laporan #${reference.id}`} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="icon" asChild>
                            <Link href="/sales-summary-references">
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">
                                {reference.label ||
                                    `Acuan Laporan #${reference.id}`}
                            </h1>
                            <p className="font-mono text-xs text-muted-foreground">
                                ID Referensi: #{reference.id}
                            </p>
                        </div>
                    </div>

                    <Button asChild>
                        <Link
                            href={`/sales-summary-references/${reference.id}/edit`}
                        >
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit Acuan
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Informasi Parameter</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 sm:grid-cols-2">
                        <div className="flex items-start gap-3">
                            <Calendar className="mt-0.5 h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Rentang Tanggal
                                </p>
                                <p className="text-sm font-medium">
                                    {formatReportDate(reference.start_date)} –{" "}
                                    {formatReportDate(reference.end_date)}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <Clock className="mt-0.5 h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Diperbarui Terakhir
                                </p>
                                <p className="text-sm font-medium">
                                    {new Intl.DateTimeFormat("id-ID", {
                                        dateStyle: "medium",
                                        timeStyle: "short",
                                    }).format(new Date(reference.updated_at))}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="space-y-3">
                    <div>
                        <h2 className="text-lg font-semibold tracking-tight">
                            Ringkasan Metrik (Dihitung Dinamis)
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Metrik berbasis produk sudah mengambil data aktif
                            dari katalog, sedangkan metrik pesanan akan aktif
                            setelah tabel <code>orders</code> tersedia.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {metrics.map((metric) => {
                            const badge = getReportMetricBadgeProps(metric.key);

                            return (
                                <Card key={metric.key}>
                                    <CardHeader className="pb-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <CardTitle className="text-base">
                                                {metric.label}
                                            </CardTitle>
                                            <Badge
                                                variant={badge.variant}
                                                className={badge.className}
                                            >
                                                {metric.is_available
                                                    ? "Data Live"
                                                    : "Menunggu Orders"}
                                            </Badge>
                                        </div>
                                        <CardDescription>
                                            {metric.description}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        {metric.is_available ? (
                                            <p className="text-3xl font-bold tabular-nums">
                                                {metric.value ?? 0}
                                            </p>
                                        ) : (
                                            <div className="space-y-1">
                                                <p className="text-2xl font-semibold text-muted-foreground">
                                                    —
                                                </p>
                                                {metric.note && (
                                                    <p className="text-xs text-muted-foreground">
                                                        {metric.note}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
