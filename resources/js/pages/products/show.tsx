import { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import { ArrowLeft, ImageOff, Loader2, Pencil, Trash2 } from "lucide-react";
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
    formatDateTimeId,
    formatRupiah,
    getProductTypeBadgeVariant,
    getStockStatusBadgeProps,
    type ProductDetail,
} from "@/types/catalog";

interface Props {
    product: ProductDetail;
    index_url: string;
    e_url: string;
    d_url: string;
}

export default function ProductsShow({
    product,
    index_url,
    e_url,
    d_url,
}: Props) {
    const [isDeleting, setIsDeleting] = useState(false);
    const stockBadge = getStockStatusBadgeProps(product.stock_status);

    const handleDelete = () => {
        router.delete(d_url, {
            onStart: () => setIsDeleting(true),
            onFinish: () => setIsDeleting(false),
        });
    };

    return (
        <>
            <Head title={`Detail ${product.name} - Manajemen Produk`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <Card className="border-sidebar-border/70 dark:border-sidebar-border">
                    <CardHeader className="flex flex-col gap-3 border-b border-sidebar-border/70 sm:flex-row sm:items-center sm:justify-between dark:border-sidebar-border">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <CardTitle className="text-lg">
                                    {product.name}
                                </CardTitle>
                                <Badge
                                    variant={getProductTypeBadgeVariant(
                                        product.product_type,
                                    )}
                                >
                                    {product.product_type_label}
                                </Badge>
                                <Badge
                                    variant={stockBadge.variant}
                                    className={stockBadge.className}
                                >
                                    {product.stock_status_label}
                                </Badge>
                                <Badge
                                    variant={
                                        product.is_active
                                            ? "default"
                                            : "secondary"
                                    }
                                >
                                    {product.is_active ? "Aktif" : "Nonaktif"}
                                </Badge>
                            </div>
                            <CardDescription>
                                Detail lengkap produk ID #{product.id}.
                            </CardDescription>
                        </div>

                        <Button variant="outline" asChild className="shrink-0">
                            <Link href={index_url}>
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali
                            </Link>
                        </Button>
                    </CardHeader>

                    <CardContent className="pt-6">
                        <div className="grid gap-6 lg:grid-cols-3">
                            {/* Foto Produk */}
                            <div className="lg:col-span-1">
                                {product.image_url ? (
                                    <img
                                        src={product.image_url}
                                        alt={product.name}
                                        className="aspect-square w-full rounded-lg border object-cover"
                                    />
                                ) : (
                                    <div className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-lg border bg-muted text-muted-foreground">
                                        <ImageOff className="h-8 w-8" />
                                        <span className="text-sm">
                                            Belum ada foto
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Informasi Detail */}
                            <dl className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
                                <div className="space-y-1 rounded-md border p-4">
                                    <dt className="text-xs font-medium text-muted-foreground">
                                        Kategori
                                    </dt>
                                    <dd className="text-sm font-medium">
                                        <Link
                                            href={product.category_url}
                                            className="hover:underline"
                                        >
                                            {product.category_name}
                                        </Link>
                                    </dd>
                                </div>

                                <div className="space-y-1 rounded-md border p-4">
                                    <dt className="text-xs font-medium text-muted-foreground">
                                        Harga
                                    </dt>
                                    <dd className="text-base font-semibold">
                                        {formatRupiah(product.price)}
                                    </dd>
                                </div>

                                <div className="space-y-1 rounded-md border p-4">
                                    <dt className="text-xs font-medium text-muted-foreground">
                                        Stok Saat Ini
                                    </dt>
                                    <dd className="text-sm font-medium">
                                        {product.stock} unit
                                    </dd>
                                </div>

                                <div className="space-y-1 rounded-md border p-4">
                                    <dt className="text-xs font-medium text-muted-foreground">
                                        Batas Stok Menipis
                                    </dt>
                                    <dd className="text-sm font-medium">
                                        {product.low_stock_threshold} unit
                                    </dd>
                                </div>

                                <div className="space-y-1 rounded-md border p-4">
                                    <dt className="text-xs font-medium text-muted-foreground">
                                        Ukuran Tanaman
                                    </dt>
                                    <dd className="text-sm font-medium">
                                        {product.plant_size ?? (
                                            <span className="font-normal text-muted-foreground">
                                                Belum diisi
                                            </span>
                                        )}
                                    </dd>
                                </div>

                                <div className="space-y-1 rounded-md border p-4">
                                    <dt className="text-xs font-medium text-muted-foreground">
                                        Media Tanam
                                    </dt>
                                    <dd className="text-sm font-medium">
                                        {product.growing_medium ?? (
                                            <span className="font-normal text-muted-foreground">
                                                Belum diisi
                                            </span>
                                        )}
                                    </dd>
                                </div>

                                <div className="space-y-1 rounded-md border p-4 sm:col-span-2">
                                    <dt className="text-xs font-medium text-muted-foreground">
                                        Deskripsi Produk
                                    </dt>
                                    <dd className="whitespace-pre-line text-sm">
                                        {product.description ?? (
                                            <span className="text-muted-foreground">
                                                Belum diisi
                                            </span>
                                        )}
                                    </dd>
                                </div>

                                <div className="space-y-1 rounded-md border p-4 sm:col-span-2">
                                    <dt className="text-xs font-medium text-muted-foreground">
                                        Panduan Perawatan
                                    </dt>
                                    <dd className="whitespace-pre-line text-sm">
                                        {product.care_guide ?? (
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
                                        {formatDateTimeId(product.created_at)}
                                    </dd>
                                </div>

                                <div className="space-y-1 rounded-md border p-4">
                                    <dt className="text-xs font-medium text-muted-foreground">
                                        Terakhir Diperbarui
                                    </dt>
                                    <dd className="text-sm font-medium">
                                        {formatDateTimeId(product.updated_at)}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </CardContent>

                    <CardFooter className="flex items-center gap-2 border-t border-sidebar-border/70 pt-4 dark:border-sidebar-border">
                        <Button asChild>
                            <Link href={e_url}>
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit Produk
                            </Link>
                        </Button>

                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button
                                    type="button"
                                    variant="destructive"
                                    disabled={isDeleting}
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
                                        Apakah Anda yakin ingin menghapus produk{" "}
                                        <strong>{product.name}</strong>?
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

ProductsShow.layout = {
    breadcrumbs: [
        {
            title: "Manajemen Produk",
            href: "/products",
        },
        {
            title: "Detail",
            href: "#",
        },
    ],
};
