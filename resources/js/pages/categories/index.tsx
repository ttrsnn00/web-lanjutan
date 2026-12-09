import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    create as categoriesCreate,
    destroy as categoriesDestroy,
    edit as categoriesEdit,
    index as categoriesIndex,
} from "@/routes/categories";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { useState } from "react";

type Category = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    products_count?: number;
};

type PaginatedCategories = {
    data: Category[];
    current_page: number;
    last_page: number;
    next_page_url: string | null;
    prev_page_url: string | null;
    total: number;
};

interface Props {
    categories: PaginatedCategories;
    filters: {
        search: string | null;
    };
}

export default function Index({ categories, filters }: Props) {
    const { auth } = usePage<{
        auth?: { user?: { role?: string } | null };
    }>().props;
    const currentRole = auth?.user?.role;
    const canManageMasterData =
        currentRole === "admin" || currentRole === "manager";

    const [search, setSearch] = useState(filters.search ?? "");
    const [deletingCategory, setDeletingCategory] = useState<Category | null>(
        null,
    );

    const visitPage = (url: string | null) => {
        if (!url) return;

        router.visit(url, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const handleDelete = () => {
        if (!deletingCategory || !canManageMasterData) return;

        router.delete(
            categoriesDestroy({ category: deletingCategory.id }).url,
            {
                preserveScroll: true,
                onSuccess: () => setDeletingCategory(null),
            },
        );
    };

    return (
        <>
            <Head title="Kategori Tanaman" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div>
                    <div className="my-4">
                        <h1 className="text-2xl font-bold">Daftar Kategori</h1>
                    </div>
                    <div className="my-4">
                        <p>Total Kategori: {categories.total}</p>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                        <Input
                            className="w-full max-w-sm"
                            value={search}
                            placeholder="Cari Kategori..."
                            onChange={(event) => {
                                const value = event.target.value;
                                setSearch(value);

                                router.get(
                                    categoriesIndex().url,
                                    { search: value },
                                    { preserveState: true, replace: true },
                                );
                            }}
                        />

                        {canManageMasterData && (
                            <Link
                                href={categoriesCreate().url}
                                className={buttonVariants()}
                            >
                                Tambah Kategori
                            </Link>
                        )}
                    </div>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Nama Kategori</TableHead>
                                <TableHead>Slug</TableHead>
                                <TableHead>Deskripsi</TableHead>
                                <TableHead>Jumlah Produk</TableHead>
                                {canManageMasterData && (
                                    <TableHead className="text-right">
                                        Aksi
                                    </TableHead>
                                )}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {categories.data.length > 0 ? (
                                categories.data.map((category) => (
                                    <TableRow key={category.id}>
                                        <TableCell>{category.id}</TableCell>
                                        <TableCell className="font-medium">
                                            {category.name}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">
                                                {category.slug}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="max-w-xs truncate">
                                            {category.description ?? "-"}
                                        </TableCell>
                                        <TableCell>
                                            {category.products_count ?? 0}
                                        </TableCell>
                                        {canManageMasterData && (
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Link
                                                        href={
                                                            categoriesEdit({
                                                                category:
                                                                    category.id,
                                                            }).url
                                                        }
                                                        className={buttonVariants(
                                                            {
                                                                variant:
                                                                    "outline",
                                                                size: "sm",
                                                            },
                                                        )}
                                                    >
                                                        Edit
                                                    </Link>
                                                    <Button
                                                        type="button"
                                                        variant="destructive"
                                                        size="sm"
                                                        onClick={() =>
                                                            setDeletingCategory(
                                                                category,
                                                            )
                                                        }
                                                    >
                                                        Hapus
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        )}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={canManageMasterData ? 6 : 5}
                                        className="h-24 text-center text-muted-foreground"
                                    >
                                        Kategori tidak ditemukan.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    <div className="flex items-center justify-between gap-4 border-t pt-4">
                        <p className="text-sm text-muted-foreground">
                            Halaman {categories.current_page} dari{" "}
                            {categories.last_page}
                        </p>

                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={!categories.prev_page_url}
                                onClick={() =>
                                    visitPage(categories.prev_page_url)
                                }
                            >
                                Previous
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={!categories.next_page_url}
                                onClick={() =>
                                    visitPage(categories.next_page_url)
                                }
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {canManageMasterData && (
                <AlertDialog
                    open={!!deletingCategory}
                    onOpenChange={(open) => !open && setDeletingCategory(null)}
                >
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>
                                Konfirmasi Hapus Kategori
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                                Apakah Anda yakin ingin menghapus kategori{" "}
                                <strong>{deletingCategory?.name}</strong>?
                                Tindakan ini tidak dapat dibatalkan.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Batal</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={handleDelete}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                                Ya, Hapus
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: "Kategori",
            href: categoriesIndex().url,
        },
    ],
};
