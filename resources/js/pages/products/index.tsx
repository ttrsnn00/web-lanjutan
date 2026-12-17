import { useEffect, useRef, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    Eye,
    ImageOff,
    Loader2,
    Pencil,
    Plus,
    RotateCcw,
    Search,
    Trash2,
} from "lucide-react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";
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
import {
    formatRupiah,
    getProductTypeBadgeVariant,
    getStockStatusBadgeProps,
    type CategoryOption,
    type PaginatedResponse,
    type ProductFilters,
    type ProductListItem,
    type ProductType,
    type SelectOption,
    type SharedPageProps,
    type StockStatus,
} from "@/types/catalog";

interface Props {
    products: PaginatedResponse<ProductListItem>;
    categoryOptions: CategoryOption[];
    productTypeOptions: SelectOption<ProductType>[];
    stockStatusOptions: SelectOption<StockStatus>[];
    filters: ProductFilters;
    index_url: string;
    c_url: string;
    b_url: string;
}

export default function ProductsIndex({
    products,
    categoryOptions,
    productTypeOptions,
    stockStatusOptions,
    filters,
    index_url,
    c_url,
    b_url,
}: Props) {
    const { auth, flash } = usePage<SharedPageProps>().props;
    const currentUserRole = auth?.role ?? auth?.user?.role;
    const isAdmin = currentUserRole === "admin";

    const [search, setSearch] = useState(filters.search ?? "");
    const [categoryFilter, setCategoryFilter] = useState<string>(
        filters.category_id || "all",
    );
    const [typeFilter, setTypeFilter] = useState<string>(
        filters.product_type || "all",
    );
    const [stockStatusFilter, setStockStatusFilter] = useState<string>(
        filters.stock_status || "all",
    );
    const [statusFilter, setStatusFilter] = useState<string>(
        filters.is_active || "all",
    );
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isDeletingBulk, setIsDeletingBulk] = useState(false);

    const isFirstRender = useRef(true);

    const buildQueryParams = (
        nextSearch: string,
        nextCategory: string,
        nextType: string,
        nextStockStatus: string,
        nextStatus: string,
    ): Record<string, string> => {
        const params: Record<string, string> = {};

        if (nextSearch.trim() !== "") {
            params.search = nextSearch.trim();
        }
        if (nextCategory !== "all") {
            params.category_id = nextCategory;
        }
        if (nextType !== "all") {
            params.product_type = nextType;
        }
        if (nextStockStatus !== "all") {
            params.stock_status = nextStockStatus;
        }
        if (nextStatus !== "all") {
            params.is_active = nextStatus;
        }

        return params;
    };

    const navigateWithFilters = (
        nextSearch: string,
        nextCategory: string,
        nextType: string,
        nextStockStatus: string,
        nextStatus: string,
    ) => {
        router.get(
            index_url,
            buildQueryParams(
                nextSearch,
                nextCategory,
                nextType,
                nextStockStatus,
                nextStatus,
            ),
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onStart: () => setIsLoading(true),
                onFinish: () => setIsLoading(false),
            },
        );
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = window.setTimeout(() => {
            navigateWithFilters(
                search,
                categoryFilter,
                typeFilter,
                stockStatusFilter,
                statusFilter,
            );
        }, 350);

        return () => window.clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    useEffect(() => {
        setSelectedIds([]);
    }, [products.current_page, products.data]);

    const selectableIds = products.data.map((product) => product.id);
    const allSelectableSelected =
        selectableIds.length > 0 &&
        selectableIds.every((id) => selectedIds.includes(id));
    const someSelectableSelected =
        selectableIds.some((id) => selectedIds.includes(id)) &&
        !allSelectableSelected;

    const handleToggleSelectAll = (checked: boolean | "indeterminate") => {
        if (checked === true) {
            setSelectedIds(selectableIds);
        } else {
            setSelectedIds([]);
        }
    };

    const handleToggleRow = (
        productId: number,
        checked: boolean | "indeterminate",
    ) => {
        if (checked === true) {
            setSelectedIds((prev) =>
                prev.includes(productId) ? prev : [...prev, productId],
            );
        } else {
            setSelectedIds((prev) => prev.filter((id) => id !== productId));
        }
    };

    const handleCategoryChange = (value: string) => {
        setCategoryFilter(value);
        navigateWithFilters(
            search,
            value,
            typeFilter,
            stockStatusFilter,
            statusFilter,
        );
    };

    const handleTypeChange = (value: string) => {
        setTypeFilter(value);
        navigateWithFilters(
            search,
            categoryFilter,
            value,
            stockStatusFilter,
            statusFilter,
        );
    };

    const handleStockStatusChange = (value: string) => {
        setStockStatusFilter(value);
        navigateWithFilters(
            search,
            categoryFilter,
            typeFilter,
            value,
            statusFilter,
        );
    };

    const handleStatusChange = (value: string) => {
        setStatusFilter(value);
        navigateWithFilters(
            search,
            categoryFilter,
            typeFilter,
            stockStatusFilter,
            value,
        );
    };

    const handleResetFilters = () => {
        setSearch("");
        setCategoryFilter("all");
        setTypeFilter("all");
        setStockStatusFilter("all");
        setStatusFilter("all");
        navigateWithFilters("", "all", "all", "all", "all");
    };

    const handleDelete = (deleteUrl: string) => {
        router.delete(deleteUrl, {
            preserveScroll: true,
            onStart: () => setIsLoading(true),
            onFinish: () => setIsLoading(false),
        });
    };

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) {
            return;
        }

        router.delete(b_url, {
            data: { ids: selectedIds },
            preserveScroll: true,
            onStart: () => {
                setIsDeletingBulk(true);
                setIsLoading(true);
            },
            onSuccess: () => setSelectedIds([]),
            onFinish: () => {
                setIsDeletingBulk(false);
                setIsLoading(false);
            },
        });
    };

    const handlePageChange = (url: string | null) => {
        if (!url) {
            return;
        }

        router.get(
            url,
            {},
            {
                preserveState: true,
                preserveScroll: true,
                onStart: () => setIsLoading(true),
                onFinish: () => setIsLoading(false),
            },
        );
    };

    const hasActiveFilters =
        search.trim() !== "" ||
        categoryFilter !== "all" ||
        typeFilter !== "all" ||
        stockStatusFilter !== "all" ||
        statusFilter !== "all";

    const pageLinks =
        products.links.length > 2 ? products.links.slice(1, -1) : [];

    return (
        <>
            <Head title="Manajemen Produk" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative flex flex-1 flex-col gap-4 overflow-hidden rounded-xl border border-sidebar-border/70 p-6 dark:border-sidebar-border">
                    {/* Header */}
                    <div className="flex flex-col gap-3 border-b border-sidebar-border/70 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-sidebar-border">
                        <div>
                            <h1 className="text-lg font-semibold">
                                Manajemen Produk
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Kelola katalog tanaman jadi, bibit, harga, foto,
                                dan ketersediaan stok.
                            </p>
                        </div>

                        {isAdmin && (
                            <Button asChild className="shrink-0">
                                <Link href={c_url}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Tambah Produk
                                </Link>
                            </Button>
                        )}
                    </div>

                    {/* Flash Feedback */}
                    {flash?.success && (
                        <div
                            role="status"
                            className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
                        >
                            {flash.success}
                        </div>
                    )}
                    {flash?.error && (
                        <div
                            role="alert"
                            className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                        >
                            {flash.error}
                        </div>
                    )}

                    {/* Filter Toolbar */}
                    <div className="flex flex-col gap-3">
                        <div className="relative w-full">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                placeholder="Cari nama produk, kategori, ukuran, atau media tanam..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9"
                                aria-label="Cari produk"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Select
                                value={categoryFilter}
                                onValueChange={handleCategoryChange}
                            >
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Semua Kategori" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Kategori
                                    </SelectItem>
                                    {categoryOptions.map((option) => (
                                        <SelectItem
                                            key={option.id}
                                            value={String(option.id)}
                                        >
                                            {option.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={typeFilter}
                                onValueChange={handleTypeChange}
                            >
                                <SelectTrigger className="w-[165px]">
                                    <SelectValue placeholder="Semua Jenis" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Jenis
                                    </SelectItem>
                                    {productTypeOptions.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={stockStatusFilter}
                                onValueChange={handleStockStatusChange}
                            >
                                <SelectTrigger className="w-[175px]">
                                    <SelectValue placeholder="Semua Status Stok" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Status Stok
                                    </SelectItem>
                                    {stockStatusOptions.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={statusFilter}
                                onValueChange={handleStatusChange}
                            >
                                <SelectTrigger className="w-[155px]">
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Status
                                    </SelectItem>
                                    <SelectItem value="1">Aktif</SelectItem>
                                    <SelectItem value="0">Nonaktif</SelectItem>
                                </SelectContent>
                            </Select>

                            {hasActiveFilters && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleResetFilters}
                                    disabled={isLoading}
                                >
                                    <RotateCcw className="mr-2 h-4 w-4" />
                                    Reset
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Bulk Action Bar */}
                    {isAdmin && selectedIds.length > 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-muted/50 px-4 py-2.5">
                            <span className="text-sm font-medium">
                                {selectedIds.length} produk dipilih
                            </span>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="sm"
                                        disabled={isDeletingBulk}
                                    >
                                        {isDeletingBulk ? (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        ) : (
                                            <Trash2 className="mr-2 h-4 w-4" />
                                        )}
                                        Hapus Terpilih
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>
                                            Konfirmasi Hapus Massal
                                        </AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Apakah Anda yakin ingin menghapus{" "}
                                            <strong>
                                                {selectedIds.length}
                                            </strong>{" "}
                                            produk yang dipilih beserta foto
                                            terkait? Tindakan ini tidak dapat
                                            dibatalkan.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>
                                            Batal
                                        </AlertDialogCancel>
                                        <AlertDialogAction
                                            onClick={handleBulkDelete}
                                        >
                                            Hapus Terpilih
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    )}

                    {/* Data Table */}
                    <div className="relative overflow-x-auto rounded-md border">
                        {isLoading && (
                            <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/60 backdrop-blur-[1px]">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Memuat data...
                                </div>
                            </div>
                        )}

                        <Table>
                            <TableHeader>
                                <TableRow>
                                    {isAdmin && (
                                        <TableHead className="w-12">
                                            <Checkbox
                                                checked={
                                                    allSelectableSelected
                                                        ? true
                                                        : someSelectableSelected
                                                          ? "indeterminate"
                                                          : false
                                                }
                                                onCheckedChange={
                                                    handleToggleSelectAll
                                                }
                                                disabled={
                                                    selectableIds.length === 0
                                                }
                                                aria-label="Pilih semua produk"
                                            />
                                        </TableHead>
                                    )}
                                    <TableHead className="w-16">Foto</TableHead>
                                    <TableHead>Produk</TableHead>
                                    <TableHead>Kategori</TableHead>
                                    <TableHead>Jenis</TableHead>
                                    <TableHead>Harga</TableHead>
                                    <TableHead>Stok</TableHead>
                                    <TableHead>Status Stok</TableHead>
                                    <TableHead>Status</TableHead>
                                    {isAdmin && (
                                        <TableHead className="text-right">
                                            Aksi
                                        </TableHead>
                                    )}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {products.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={isAdmin ? 10 : 8}
                                            className="h-28 text-center text-muted-foreground"
                                        >
                                            {hasActiveFilters
                                                ? "Tidak ada produk yang sesuai dengan pencarian atau filter."
                                                : "Belum ada data produk."}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    products.data.map((product) => {
                                        const stockBadge =
                                            getStockStatusBadgeProps(
                                                product.stock_status,
                                            );

                                        return (
                                            <TableRow key={product.id}>
                                                {isAdmin && (
                                                    <TableCell>
                                                        <Checkbox
                                                            checked={selectedIds.includes(
                                                                product.id,
                                                            )}
                                                            onCheckedChange={(
                                                                checked,
                                                            ) =>
                                                                handleToggleRow(
                                                                    product.id,
                                                                    checked,
                                                                )
                                                            }
                                                            aria-label={`Pilih ${product.name}`}
                                                        />
                                                    </TableCell>
                                                )}
                                                <TableCell>
                                                    {product.image_url ? (
                                                        <img
                                                            src={
                                                                product.image_url
                                                            }
                                                            alt={product.name}
                                                            className="h-11 w-11 rounded-md border object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-11 w-11 items-center justify-center rounded-md border bg-muted text-muted-foreground">
                                                            <ImageOff className="h-4 w-4" />
                                                        </div>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-medium">
                                                        {product.name}
                                                    </div>
                                                    {product.plant_size && (
                                                        <div className="text-xs text-muted-foreground">
                                                            Ukuran:{" "}
                                                            {product.plant_size}
                                                        </div>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {product.category_name}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={getProductTypeBadgeVariant(
                                                            product.product_type,
                                                        )}
                                                    >
                                                        {
                                                            product.product_type_label
                                                        }
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="whitespace-nowrap font-medium">
                                                    {formatRupiah(
                                                        product.price,
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <span className="font-medium">
                                                        {product.stock}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {" "}
                                                        (min.{" "}
                                                        {
                                                            product.low_stock_threshold
                                                        }
                                                        )
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={
                                                            stockBadge.variant
                                                        }
                                                        className={
                                                            stockBadge.className
                                                        }
                                                    >
                                                        {
                                                            product.stock_status_label
                                                        }
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={
                                                            product.is_active
                                                                ? "default"
                                                                : "secondary"
                                                        }
                                                    >
                                                        {product.is_active
                                                            ? "Aktif"
                                                            : "Nonaktif"}
                                                    </Badge>
                                                </TableCell>
                                                {isAdmin && (
                                                    <TableCell>
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                asChild
                                                                title="Detail produk"
                                                            >
                                                                <Link
                                                                    href={
                                                                        product.s_url
                                                                    }
                                                                >
                                                                    <Eye className="h-4 w-4" />
                                                                    <span className="sr-only">
                                                                        Detail
                                                                    </span>
                                                                </Link>
                                                            </Button>
                                                            <Button
                                                                variant="outline"
                                                                size="icon"
                                                                asChild
                                                                title="Edit produk"
                                                            >
                                                                <Link
                                                                    href={
                                                                        product.e_url
                                                                    }
                                                                >
                                                                    <Pencil className="h-4 w-4" />
                                                                    <span className="sr-only">
                                                                        Edit
                                                                    </span>
                                                                </Link>
                                                            </Button>
                                                            <AlertDialog>
                                                                <AlertDialogTrigger
                                                                    asChild
                                                                >
                                                                    <Button
                                                                        type="button"
                                                                        variant="destructive"
                                                                        size="icon"
                                                                        title="Hapus produk"
                                                                    >
                                                                        <Trash2 className="h-4 w-4" />
                                                                        <span className="sr-only">
                                                                            Hapus
                                                                        </span>
                                                                    </Button>
                                                                </AlertDialogTrigger>
                                                                <AlertDialogContent>
                                                                    <AlertDialogHeader>
                                                                        <AlertDialogTitle>
                                                                            Konfirmasi
                                                                            Hapus
                                                                        </AlertDialogTitle>
                                                                        <AlertDialogDescription>
                                                                            Apakah
                                                                            Anda
                                                                            yakin
                                                                            ingin
                                                                            menghapus
                                                                            produk{" "}
                                                                            <strong>
                                                                                {
                                                                                    product.name
                                                                                }
                                                                            </strong>
                                                                            ?
                                                                            Tindakan
                                                                            ini
                                                                            tidak
                                                                            dapat
                                                                            dibatalkan.
                                                                        </AlertDialogDescription>
                                                                    </AlertDialogHeader>
                                                                    <AlertDialogFooter>
                                                                        <AlertDialogCancel>
                                                                            Batal
                                                                        </AlertDialogCancel>
                                                                        <AlertDialogAction
                                                                            onClick={() =>
                                                                                handleDelete(
                                                                                    product.d_url,
                                                                                )
                                                                            }
                                                                        >
                                                                            Hapus
                                                                        </AlertDialogAction>
                                                                    </AlertDialogFooter>
                                                                </AlertDialogContent>
                                                            </AlertDialog>
                                                        </div>
                                                    </TableCell>
                                                )}
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                        <p className="text-sm text-muted-foreground">
                            {products.total > 0
                                ? `Menampilkan ${products.from ?? 0}–${products.to ?? 0} dari ${products.total} produk`
                                : "Total 0 produk"}
                        </p>

                        {products.last_page > 1 && (
                            <Pagination className="mx-0 w-auto">
                                <PaginationContent>
                                    <PaginationItem>
                                        <PaginationPrevious
                                            href={products.prev_page_url ?? "#"}
                                            aria-disabled={
                                                !products.prev_page_url
                                            }
                                            className={
                                                !products.prev_page_url
                                                    ? "pointer-events-none opacity-50"
                                                    : ""
                                            }
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handlePageChange(
                                                    products.prev_page_url,
                                                );
                                            }}
                                        />
                                    </PaginationItem>

                                    {pageLinks.map((link, idx) => (
                                        <PaginationItem
                                            key={`${link.label}-${idx}`}
                                        >
                                            {link.label === "..." ? (
                                                <PaginationEllipsis />
                                            ) : (
                                                <PaginationLink
                                                    href={link.url ?? "#"}
                                                    isActive={link.active}
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        handlePageChange(
                                                            link.url,
                                                        );
                                                    }}
                                                >
                                                    {link.label}
                                                </PaginationLink>
                                            )}
                                        </PaginationItem>
                                    ))}

                                    <PaginationItem>
                                        <PaginationNext
                                            href={products.next_page_url ?? "#"}
                                            aria-disabled={
                                                !products.next_page_url
                                            }
                                            className={
                                                !products.next_page_url
                                                    ? "pointer-events-none opacity-50"
                                                    : ""
                                            }
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handlePageChange(
                                                    products.next_page_url,
                                                );
                                            }}
                                        />
                                    </PaginationItem>
                                </PaginationContent>
                            </Pagination>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

ProductsIndex.layout = {
    breadcrumbs: [
        {
            title: "Manajemen Produk",
            href: "/products",
        },
    ],
};
