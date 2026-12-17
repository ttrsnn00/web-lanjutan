import { useEffect, useRef, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    Eye,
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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    formatDateTimeId,
    type CategoryFilters,
    type CategoryListItem,
    type PaginatedResponse,
    type SharedPageProps,
} from "@/types/catalog";

interface Props {
    categories: PaginatedResponse<CategoryListItem>;
    filters: CategoryFilters;
    index_url: string;
    c_url: string;
    b_url: string;
}

export default function CategoriesIndex({
    categories,
    filters,
    index_url,
    c_url,
    b_url,
}: Props) {
    const { auth, flash } = usePage<SharedPageProps>().props;
    const currentUserRole = auth?.role ?? auth?.user?.role;
    const isAdmin = currentUserRole === "admin";

    const [search, setSearch] = useState(filters.search ?? "");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isDeletingBulk, setIsDeletingBulk] = useState(false);

    const isFirstRender = useRef(true);

    const navigateWithFilters = (nextSearch: string) => {
        const params: Record<string, string> = {};
        if (nextSearch.trim() !== "") {
            params.search = nextSearch.trim();
        }

        router.get(index_url, params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onStart: () => setIsLoading(true),
            onFinish: () => setIsLoading(false),
        });
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = window.setTimeout(() => {
            navigateWithFilters(search);
        }, 350);

        return () => window.clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    useEffect(() => {
        setSelectedIds([]);
    }, [categories.current_page, categories.data]);

    const selectableIds = categories.data
        .filter((category) => category.products_count === 0)
        .map((category) => category.id);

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
        categoryId: number,
        checked: boolean | "indeterminate",
    ) => {
        if (checked === true) {
            setSelectedIds((prev) =>
                prev.includes(categoryId) ? prev : [...prev, categoryId],
            );
        } else {
            setSelectedIds((prev) => prev.filter((id) => id !== categoryId));
        }
    };

    const handleResetFilters = () => {
        setSearch("");
        navigateWithFilters("");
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

    const hasActiveFilters = search.trim() !== "";
    const pageLinks =
        categories.links.length > 2 ? categories.links.slice(1, -1) : [];

    return (
        <>
            <Head title="Manajemen Kategori" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative flex flex-1 flex-col gap-4 overflow-hidden rounded-xl border border-sidebar-border/70 p-6 dark:border-sidebar-border">
                    {/* Header */}
                    <div className="flex flex-col gap-3 border-b border-sidebar-border/70 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-sidebar-border">
                        <div>
                            <h1 className="text-lg font-semibold">
                                Manajemen Kategori
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Kelola pengelompokan produk tanaman dan bibit
                                SiTunasMekar.
                            </p>
                        </div>

                        {isAdmin && (
                            <Button asChild className="shrink-0">
                                <Link href={c_url}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Tambah Kategori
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

                    {/* Search Toolbar */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                placeholder="Cari nama, slug, atau deskripsi kategori..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9"
                                aria-label="Cari kategori"
                            />
                        </div>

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

                    {/* Bulk Action Bar */}
                    {isAdmin && selectedIds.length > 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-muted/50 px-4 py-2.5">
                            <span className="text-sm font-medium">
                                {selectedIds.length} kategori dipilih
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
                                            kategori yang dipilih? Tindakan ini
                                            tidak dapat dibatalkan.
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
                                                aria-label="Pilih semua kategori yang dapat dihapus"
                                            />
                                        </TableHead>
                                    )}
                                    <TableHead className="w-16">ID</TableHead>
                                    <TableHead>Nama Kategori</TableHead>
                                    <TableHead>Slug</TableHead>
                                    <TableHead>Jumlah Produk</TableHead>
                                    <TableHead>Dibuat</TableHead>
                                    {isAdmin && (
                                        <TableHead className="text-right">
                                            Aksi
                                        </TableHead>
                                    )}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {categories.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={isAdmin ? 7 : 5}
                                            className="h-28 text-center text-muted-foreground"
                                        >
                                            {hasActiveFilters
                                                ? "Tidak ada kategori yang sesuai dengan pencarian."
                                                : "Belum ada data kategori."}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    categories.data.map((category) => {
                                        const hasProducts =
                                            category.products_count > 0;

                                        return (
                                            <TableRow key={category.id}>
                                                {isAdmin && (
                                                    <TableCell>
                                                        <Checkbox
                                                            checked={selectedIds.includes(
                                                                category.id,
                                                            )}
                                                            onCheckedChange={(
                                                                checked,
                                                            ) =>
                                                                handleToggleRow(
                                                                    category.id,
                                                                    checked,
                                                                )
                                                            }
                                                            disabled={
                                                                hasProducts
                                                            }
                                                            title={
                                                                hasProducts
                                                                    ? "Kategori masih memiliki produk"
                                                                    : undefined
                                                            }
                                                            aria-label={`Pilih ${category.name}`}
                                                        />
                                                    </TableCell>
                                                )}
                                                <TableCell className="font-mono text-xs">
                                                    {category.id}
                                                </TableCell>
                                                <TableCell className="font-medium">
                                                    {category.name}
                                                </TableCell>
                                                <TableCell className="font-mono text-xs text-muted-foreground">
                                                    {category.slug}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={
                                                            hasProducts
                                                                ? "secondary"
                                                                : "outline"
                                                        }
                                                    >
                                                        {
                                                            category.products_count
                                                        }{" "}
                                                        produk
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                                                    {formatDateTimeId(
                                                        category.created_at,
                                                    )}
                                                </TableCell>
                                                {isAdmin && (
                                                    <TableCell>
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                asChild
                                                                title="Detail kategori"
                                                            >
                                                                <Link
                                                                    href={
                                                                        category.s_url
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
                                                                title="Edit kategori"
                                                            >
                                                                <Link
                                                                    href={
                                                                        category.e_url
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
                                                                        disabled={
                                                                            hasProducts
                                                                        }
                                                                        title={
                                                                            hasProducts
                                                                                ? "Kategori tidak dapat dihapus karena masih digunakan oleh produk"
                                                                                : "Hapus kategori"
                                                                        }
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
                                                                            kategori{" "}
                                                                            <strong>
                                                                                {
                                                                                    category.name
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
                                                                                    category.d_url,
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
                            {categories.total > 0
                                ? `Menampilkan ${categories.from ?? 0}–${categories.to ?? 0} dari ${categories.total} kategori`
                                : "Total 0 kategori"}
                        </p>

                        {categories.last_page > 1 && (
                            <Pagination className="mx-0 w-auto">
                                <PaginationContent>
                                    <PaginationItem>
                                        <PaginationPrevious
                                            href={
                                                categories.prev_page_url ?? "#"
                                            }
                                            aria-disabled={
                                                !categories.prev_page_url
                                            }
                                            className={
                                                !categories.prev_page_url
                                                    ? "pointer-events-none opacity-50"
                                                    : ""
                                            }
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handlePageChange(
                                                    categories.prev_page_url,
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
                                            href={
                                                categories.next_page_url ?? "#"
                                            }
                                            aria-disabled={
                                                !categories.next_page_url
                                            }
                                            className={
                                                !categories.next_page_url
                                                    ? "pointer-events-none opacity-50"
                                                    : ""
                                            }
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handlePageChange(
                                                    categories.next_page_url,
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

CategoriesIndex.layout = {
    breadcrumbs: [
        {
            title: "Manajemen Kategori",
            href: "/categories",
        },
    ],
};
