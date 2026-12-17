import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import AppLayout from "@/layouts/app-layout";
import type { BreadcrumbItem } from "@/types";
import {
    formatReportDate,
    getReportMetricBadgeProps,
    getReportMetricLabel,
    type PaginatedSalesSummaryReferences,
    type ReportMetricOption,
    type SalesSummaryReference,
    type SalesSummaryReferenceFilters,
} from "@/types/reporting";
import { Head, Link, router } from "@inertiajs/react";
import { Eye, Pencil, Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

interface Props {
    references: PaginatedSalesSummaryReferences;
    filters: SalesSummaryReferenceFilters;
    metricOptions: ReportMetricOption[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: "Acuan Laporan",
        href: "/sales-summary-references",
    },
];

function cleanPaginationLabel(label: string): string {
    return label
        .replace(/&laquo;/g, "«")
        .replace(/&raquo;/g, "»")
        .replace(/Previous/i, "Sebelumnya")
        .replace(/Next/i, "Berikutnya");
}

export default function SalesSummaryReferenceIndex({
    references,
    filters,
    metricOptions,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const [metricCategory, setMetricCategory] = useState(
        filters.metric_category || "all",
    );
    const [startDateFrom, setStartDateFrom] = useState(filters.start_date_from);
    const [endDateTo, setEndDateTo] = useState(filters.end_date_to);

    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [deleteTarget, setDeleteTarget] =
        useState<SalesSummaryReference | null>(null);
    const [isBulkDialogOpen, setIsBulkDialogOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const currentPageIds = references.data.map((item) => item.id);
    const allSelected =
        currentPageIds.length > 0 &&
        currentPageIds.every((id) => selectedIds.includes(id));
    const someSelected =
        currentPageIds.some((id) => selectedIds.includes(id)) && !allSelected;

    const applyFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSelectedIds([]);

        router.get(
            "/sales-summary-references",
            {
                search: search.trim() || undefined,
                metric_category:
                    metricCategory === "all" ? undefined : metricCategory,
                start_date_from: startDateFrom || undefined,
                end_date_to: endDateTo || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const resetFilters = () => {
        setSearch("");
        setMetricCategory("all");
        setStartDateFrom("");
        setEndDateTo("");
        setSelectedIds([]);

        router.get(
            "/sales-summary-references",
            {},
            { preserveState: true, replace: true },
        );
    };

    const toggleSelectAll = (checked: boolean | "indeterminate") => {
        if (checked === true) {
            setSelectedIds(currentPageIds);
            return;
        }
        setSelectedIds([]);
    };

    const toggleSelectOne = (
        id: number,
        checked: boolean | "indeterminate",
    ) => {
        if (checked === true) {
            setSelectedIds((prev) =>
                prev.includes(id) ? prev : [...prev, id],
            );
            return;
        }
        setSelectedIds((prev) => prev.filter((item) => item !== id));
    };

    const confirmSingleDelete = () => {
        if (!deleteTarget) {
            return;
        }

        setIsDeleting(true);
        router.delete(`/sales-summary-references/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setSelectedIds((prev) =>
                    prev.filter((id) => id !== deleteTarget.id),
                );
                setDeleteTarget(null);
            },
            onFinish: () => setIsDeleting(false),
        });
    };

    const confirmBulkDelete = () => {
        if (selectedIds.length === 0) {
            return;
        }

        setIsDeleting(true);
        router.delete("/sales-summary-references/bulk-delete", {
            data: { ids: selectedIds },
            preserveScroll: true,
            onSuccess: () => {
                setSelectedIds([]);
                setIsBulkDialogOpen(false);
            },
            onFinish: () => setIsDeleting(false),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Acuan Laporan Penjualan" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Acuan Laporan Penjualan
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Kelola parameter rentang tanggal dan metrik yang
                            digunakan untuk ringkasan penjualan.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {selectedIds.length > 0 && (
                            <Button
                                variant="destructive"
                                onClick={() => setIsBulkDialogOpen(true)}
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Hapus Terpilih ({selectedIds.length})
                            </Button>
                        )}
                        <Button asChild>
                            <Link href="/sales-summary-references/create">
                                <Plus className="mr-2 h-4 w-4" />
                                Tambah Acuan
                            </Link>
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader className="pb-4">
                        <CardTitle className="text-base font-medium">
                            Filter Data
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form
                            onSubmit={applyFilters}
                            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
                        >
                            <div className="space-y-2 lg:col-span-2">
                                <Label htmlFor="search">Cari Label / ID</Label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        id="search"
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        placeholder="Cari label atau nomor ID..."
                                        className="pl-9"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="metric_category">
                                    Kategori Metrik
                                </Label>
                                <Select
                                    value={metricCategory}
                                    onValueChange={setMetricCategory}
                                >
                                    <SelectTrigger id="metric_category">
                                        <SelectValue placeholder="Semua metrik" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Semua Metrik
                                        </SelectItem>
                                        {metricOptions.map((option) => (
                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="start_date_from">
                                    Mulai Dari
                                </Label>
                                <Input
                                    id="start_date_from"
                                    type="date"
                                    value={startDateFrom}
                                    onChange={(e) =>
                                        setStartDateFrom(e.target.value)
                                    }
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="end_date_to">
                                    Sampai Akhir
                                </Label>
                                <Input
                                    id="end_date_to"
                                    type="date"
                                    value={endDateTo}
                                    onChange={(e) =>
                                        setEndDateTo(e.target.value)
                                    }
                                />
                            </div>

                            <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-5">
                                <Button type="submit">Terapkan Filter</Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={resetFilters}
                                >
                                    <RotateCcw className="mr-2 h-4 w-4" />
                                    Reset
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-12">
                                            <Checkbox
                                                checked={
                                                    allSelected
                                                        ? true
                                                        : someSelected
                                                          ? "indeterminate"
                                                          : false
                                                }
                                                onCheckedChange={
                                                    toggleSelectAll
                                                }
                                                aria-label="Pilih semua baris"
                                            />
                                        </TableHead>
                                        <TableHead className="w-20">
                                            ID
                                        </TableHead>
                                        <TableHead>Label</TableHead>
                                        <TableHead>Rentang Tanggal</TableHead>
                                        <TableHead>Kategori Metrik</TableHead>
                                        <TableHead className="w-36 text-right">
                                            Aksi
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {references.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={6}
                                                className="h-24 text-center text-muted-foreground"
                                            >
                                                Belum ada acuan laporan yang
                                                sesuai filter.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        references.data.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell>
                                                    <Checkbox
                                                        checked={selectedIds.includes(
                                                            item.id,
                                                        )}
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            toggleSelectOne(
                                                                item.id,
                                                                checked,
                                                            )
                                                        }
                                                        aria-label={`Pilih laporan ${item.id}`}
                                                    />
                                                </TableCell>
                                                <TableCell className="font-mono text-sm">
                                                    #{item.id}
                                                </TableCell>
                                                <TableCell className="font-medium">
                                                    {item.label || (
                                                        <span className="italic text-muted-foreground">
                                                            Tanpa label
                                                        </span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="whitespace-nowrap text-sm">
                                                    {formatReportDate(
                                                        item.start_date,
                                                    )}{" "}
                                                    –{" "}
                                                    {formatReportDate(
                                                        item.end_date,
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {item.metric_categories.map(
                                                            (metric) => {
                                                                const badge =
                                                                    getReportMetricBadgeProps(
                                                                        metric,
                                                                    );
                                                                return (
                                                                    <Badge
                                                                        key={
                                                                            metric
                                                                        }
                                                                        variant={
                                                                            badge.variant
                                                                        }
                                                                        className={
                                                                            badge.className
                                                                        }
                                                                    >
                                                                        {getReportMetricLabel(
                                                                            metric,
                                                                        )}
                                                                    </Badge>
                                                                );
                                                            },
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            asChild
                                                        >
                                                            <Link
                                                                href={`/sales-summary-references/${item.id}`}
                                                                title="Lihat Detail"
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            asChild
                                                        >
                                                            <Link
                                                                href={`/sales-summary-references/${item.id}/edit`}
                                                                title="Edit"
                                                            >
                                                                <Pencil className="h-4 w-4" />
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-destructive hover:text-destructive"
                                                            onClick={() =>
                                                                setDeleteTarget(
                                                                    item,
                                                                )
                                                            }
                                                            title="Hapus"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {references.total > 0 && (
                            <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-sm text-muted-foreground">
                                    Menampilkan {references.from ?? 0}–
                                    {references.to ?? 0} dari {references.total}{" "}
                                    data
                                </p>
                                <div className="flex flex-wrap gap-1">
                                    {references.links.map((link, index) =>
                                        link.url ? (
                                            <Button
                                                key={`${link.label}-${index}`}
                                                variant={
                                                    link.active
                                                        ? "default"
                                                        : "outline"
                                                }
                                                size="sm"
                                                asChild
                                            >
                                                <Link href={link.url}>
                                                    {cleanPaginationLabel(
                                                        link.label,
                                                    )}
                                                </Link>
                                            </Button>
                                        ) : (
                                            <Button
                                                key={`${link.label}-${index}`}
                                                variant="outline"
                                                size="sm"
                                                disabled
                                            >
                                                {cleanPaginationLabel(
                                                    link.label,
                                                )}
                                            </Button>
                                        ),
                                    )}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Dialog
                open={deleteTarget !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeleteTarget(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hapus Acuan Laporan?</DialogTitle>
                        <DialogDescription>
                            Acuan laporan{" "}
                            <span className="font-medium text-foreground">
                                {deleteTarget?.label || `#${deleteTarget?.id}`}
                            </span>{" "}
                            akan dihapus secara permanen.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeleteTarget(null)}
                            disabled={isDeleting}
                        >
                            Batal
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={confirmSingleDelete}
                            disabled={isDeleting}
                        >
                            {isDeleting ? "Menghapus..." : "Hapus"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isBulkDialogOpen} onOpenChange={setIsBulkDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            Hapus {selectedIds.length} Acuan Laporan?
                        </DialogTitle>
                        <DialogDescription>
                            Seluruh acuan laporan yang dipilih akan dihapus
                            secara permanen. Tindakan ini tidak dapat
                            dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsBulkDialogOpen(false)}
                            disabled={isDeleting}
                        >
                            Batal
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={confirmBulkDelete}
                            disabled={isDeleting}
                        >
                            {isDeleting ? "Menghapus..." : "Hapus Semua"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
