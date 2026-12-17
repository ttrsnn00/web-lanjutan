import { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import { ArrowLeft, ExternalLink, Loader2, Pencil, Trash2 } from "lucide-react";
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
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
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
    formatRupiah,
    getProductTypeBadgeVariant,
    getStockStatusBadgeProps,
    type CategoryDetail,
    type CategoryRecentProduct,
} from "@/types/catalog";

interface Props {
    category: CategoryDetail;
    recentProducts: CategoryRecentProduct[];
    index_url: string;
    e_url: string;
    d_url: string;
    products_url: string;
}

export default function CategoriesShow({
    category,
    recentProducts,
    index_url,
    e_url,
    d_url,
    products_url,
}: Props) {
    const [isDeleting, setIsDeleting] = useState(false);
    const hasProducts = category.products_count > 0;

    const handleDelete = () => {
        router.delete(d_url, {
            onStart: () => setIsDeleting(true),
            onFinish: () => setIsDeleting(false),
        });
    };

    return (
        <>
            <Head title={`Detail ${category.name} - Manajemen Kategori`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <Card className="border-sidebar-border/70 dark:border-sidebar-border">
                    <CardHeader className="flex flex-col gap-3 border-b border-sidebar-border/70 sm:flex-row sm:items-center sm:justify-between dark:border-sidebar-border">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <CardTitle className="text-lg">
                                    {category.name}
                                </CardTitle>
                                <Badge variant="secondary">
                                    {category.products_count} produk
                                </Badge>
                            </div>
                            <CardDescription>
                                Informasi detail kategori ID #{category.id}.
                            </CardDescription>
                        </div>

                        <Button variant="outline" asChild className="shrink-0">
                            <Link href={index_url}>
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali
                            </Link>
                        </Button>
                    </CardHeader>

                    <CardContent className="space-y-6 pt-6">
                        <dl className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1 rounded-md border p-4">
                                <dt className="text-xs font-medium text-muted-foreground">
                                    Nama Kategori
                                </dt>
                                <dd className="text-sm font-medium">
                                    {category.name}
                                </dd>
                            </div>

                            <div className="space-y-1 rounded-md border p-4">
                                <dt className="text-xs font-medium text-muted-foreground">
                                    Slug
                                </dt>
                                <dd className="font-mono text-sm">
                                    {category.slug}
                                </dd>
                            </div>

                            <div className="space-y-1 rounded-md border p-4 sm:col-span-2">
                                <dt className="text-xs font-medium text-muted-foreground">
                                    Deskripsi
                                </dt>
                                <dd className="whitespace-pre-line text-sm">
                                    {category.description ?? (
                                        <span className="text-muted-foreground">
                                            Belum diisi
                                        </span>
                                    )}
                                </dd>
                            </div>

                            <div className="space-y-1 rounded-md border p-4">
                                <dt className="text-xs font-medium text-muted-foreground">
                                    Tanggal Dibuat
                                </dt>
                                <dd className="text-sm font-medium">
                                    {formatDateTimeId(category.created_at)}
                                </dd>
                            </div>

                            <div className="space-y-1 rounded-md border p-4">
                                <dt className="text-xs font-medium text-muted-foreground">
                                    Terakhir Diperbarui
                                </dt>
                                <dd className="text-sm font-medium">
                                    {formatDateTimeId(category.updated_at)}
                                </dd>
                            </div>
                        </dl>

                        {/* Daftar ringkas produk terkait */}
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-sm font-semibold">
                                    Produk dalam Kategori Ini
                                </h2>
                                {hasProducts && (
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={products_url}>
                                            Lihat Semua Produk
                                            <ExternalLink className="ml-2 h-3.5 w-3.5" />
                                        </Link>
                                    </Button>
                                )}
                            </div>

                            <div className="overflow-x-auto rounded-md border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Nama Produk</TableHead>
                                            <TableHead>Jenis</TableHead>
                                            <TableHead>Harga</TableHead>
                                            <TableHead>Stok</TableHead>
                                            <TableHead>Status Stok</TableHead>
                                            <TableHead>Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {recentProducts.length === 0 ? (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={6}
                                                    className="h-20 text-center text-muted-foreground"
                                                >
                                                    Belum ada produk pada
                                                    kategori ini.
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            recentProducts.map((product) => {
                                                const stockBadge =
                                                    getStockStatusBadgeProps(
                                                        product.stock_status,
                                                    );

                                                return (
                                                    <TableRow key={product.id}>
                                                        <TableCell className="font-medium">
                                                            <Link
                                                                href={
                                                                    product.s_url
                                                                }
                                                                className="hover:underline"
                                                            >
                                                                {product.name}
                                                            </Link>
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
                                                        <TableCell className="whitespace-nowrap">
                                                            {formatRupiah(
                                                                product.price,
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            {product.stock}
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
                                                    </TableRow>
                                                );
                                            })
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </CardContent>

                    <CardFooter className="flex items-center gap-2 border-t border-sidebar-border/70 pt-4 dark:border-sidebar-border">
                        <Button asChild>
                            <Link href={e_url}>
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit Kategori
                            </Link>
                        </Button>

                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button
                                    type="button"
                                    variant="destructive"
                                    disabled={hasProducts || isDeleting}
                                    title={
                                        hasProducts
                                            ? "Kategori tidak dapat dihapus karena masih digunakan oleh produk"
                                            : "Hapus kategori"
                                    }
                                >
                                    {isDeleting ? (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                        <Trash2 className="mr-2 h-4 w-4" />
                                    )}
                                    Hapus
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Konfirmasi Hapus
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Apakah Anda yakin ingin menghapus
                                        kategori{" "}
                                        <strong>{category.name}</strong>?
                                        Tindakan ini tidak dapat dibatalkan.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Batal</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDelete}>
                                        Hapus
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </CardFooter>
                </Card>
            </div>
        </>
    );
}

CategoriesShow.layout = {
    breadcrumbs: [
        {
            title: "Manajemen Kategori",
            href: "/categories",
        },
        {
            title: "Detail",
            href: "#",
        },
    ],
};
