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
    create as productsCreate,
    destroy as productsDestroy,
    edit as productsEdit,
    index as productsIndex,
} from "@/routes/products";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { useState } from "react";

type CategoryOption = {
    id: number;
    name: string;
};

type Product = {
    id: number;
    category_id: number;
    category: CategoryOption | null;
    name: string;
    product_type: "bibit" | "tanaman_jadi" | string;
    plant_size: string | null;
    growing_medium: string | null;
    price: number;
    stock: number;
    stock_status: "in_stock" | "low_stock" | "out_of_stock" | string;
    image_url: string | null;
    is_active: boolean;
};

type PaginatedProducts = {
    data: Product[];
    current_page: number;
    last_page: number;
    next_page_url: string | null;
    prev_page_url: string | null;
    total: number;
};

interface Props {
    products: PaginatedProducts;
    categories: CategoryOption[];
    filters: {
        search: string | null;
        category_id: string;
        product_type: string;
    };
}

const formatRupiah = (value: number) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(value);

const productTypeLabel: Record<string, string> = {
    bibit: "Bibit",
    tanaman_jadi: "Tanaman Jadi",
};

export default function Index({ products, categories, filters }: Props) {
    const { auth } = usePage<{
        auth?: { user?: { role?: string } | null };
    }>().props;
    const currentRole = auth?.user?.role;
    const canManageMasterData =
        currentRole === "admin" || currentRole === "manager";

    const [search, setSearch] = useState(filters.search ?? "");
    const [categoryId, setCategoryId] = useState(filters.category_id || "all");
    const [productType, setProductType] = useState(
        filters.product_type || "all",
    );
    const [deletingProduct, setDeletingProduct] = useState<Product | null>(
        null,
    );

    const applyFilter = (
        nextSearch: string,
        nextCategory: string,
        nextType: string,
    ) => {
        router.get(
            productsIndex().url,
            {
                search: nextSearch || undefined,
                category_id: nextCategory !== "all" ? nextCategory : undefined,
                product_type: nextType !== "all" ? nextType : undefined,
            },
            {
                preserveState: true,
                replace: true,
            },
        );
    };

    const visitPage = (url: string | null) => {
        if (!url) return;

        router.visit(url, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const handleDelete = () => {
        if (!deletingProduct || !canManageMasterData) return;

        router.delete(productsDestroy({ product: deletingProduct.id }).url, {
            preserveScroll: true,
            onSuccess: () => setDeletingProduct(null),
        });
    };

    return (
        <>
            <Head title="Manajemen Produk" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div>
                    <div className="my-4">
                        <h1 className="text-2xl font-bold">Daftar Produk</h1>
                    </div>
                    <div className="my-4">
                        <p>Total Produk: {products.total}</p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-1 flex-wrap items-center gap-3">
                            <Input
                                className="w-full max-w-xs"
                                value={search}
                                placeholder="Cari nama / media tanam..."
                                onChange={(event) => {
                                    const value = event.target.value;
                                    setSearch(value);
                                    applyFilter(value, categoryId, productType);
                                }}
                            />

                            <Select
                                value={categoryId}
                                onValueChange={(value) => {
                                    if (!value) return;
                                    setCategoryId(value);
                                    applyFilter(search, value, productType);
                                }}
                            >
                                <SelectTrigger className="w-48">
                                    <SelectValue placeholder="Semua Kategori" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Kategori
                                    </SelectItem>
                                    {categories.map((cat) => (
                                        <SelectItem
                                            key={cat.id}
                                            value={String(cat.id)}
                                        >
                                            {cat.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={productType}
                                onValueChange={(value) => {
                                    if (!value) return;
                                    setProductType(value);
                                    applyFilter(search, categoryId, value);
                                }}
                            >
                                <SelectTrigger className="w-44">
                                    <SelectValue placeholder="Semua Tipe" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Tipe
                                    </SelectItem>
                                    <SelectItem value="bibit">Bibit</SelectItem>
                                    <SelectItem value="tanaman_jadi">
                                        Tanaman Jadi
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {canManageMasterData && (
                            <Link
                                href={productsCreate().url}
                                className={buttonVariants()}
                            >
                                Tambah Produk
                            </Link>
                        )}
                    </div>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Produk</TableHead>
                                <TableHead>Kategori</TableHead>
                                <TableHead>Tipe</TableHead>
                                <TableHead>Ukuran</TableHead>
                                <TableHead>Harga</TableHead>
                                <TableHead>Stok</TableHead>
                                <TableHead>Status</TableHead>
                                {canManageMasterData && (
                                    <TableHead className="text-right">
                                        Aksi
                                    </TableHead>
                                )}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {products.data.length > 0 ? (
                                products.data.map((product) => (
                                    <TableRow key={product.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                {product.image_url ? (
                                                    <img
                                                        src={product.image_url}
                                                        alt={product.name}
                                                        className="h-10 w-10 rounded-md object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">
                                                        No Img
                                                    </div>
                                                )}
                                                <span className="font-medium">
                                                    {product.name}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {product.category?.name ?? "-"}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">
                                                {productTypeLabel[
                                                    product.product_type
                                                ] ?? product.product_type}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {product.plant_size ?? "-"}
                                        </TableCell>
                                        <TableCell>
                                            {formatRupiah(product.price)}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    product.stock_status ===
                                                    "out_of_stock"
                                                        ? "destructive"
                                                        : product.stock_status ===
                                                            "low_stock"
                                                          ? "secondary"
                                                          : "default"
                                                }
                                            >
                                                {product.stock}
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
                                                    : "Arsip"}
                                            </Badge>
                                        </TableCell>
                                        {canManageMasterData && (
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Link
                                                        href={
                                                            productsEdit({
                                                                product:
                                                                    product.id,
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
                                                            setDeletingProduct(
                                                                product,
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
                                        colSpan={canManageMasterData ? 8 : 7}
                                        className="h-24 text-center text-muted-foreground"
                                    >
                                        Produk tidak ditemukan.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    <div className="flex items-center justify-between gap-4 border-t pt-4">
                        <p className="text-sm text-muted-foreground">
                            Halaman {products.current_page} dari{" "}
                            {products.last_page}
                        </p>

                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={!products.prev_page_url}
                                onClick={() =>
                                    visitPage(products.prev_page_url)
                                }
                            >
                                Previous
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={!products.next_page_url}
                                onClick={() =>
                                    visitPage(products.next_page_url)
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
                    open={!!deletingProduct}
                    onOpenChange={(open) => !open && setDeletingProduct(null)}
                >
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>
                                Konfirmasi Hapus Produk
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                                Apakah Anda yakin ingin menghapus produk{" "}
                                <strong>{deletingProduct?.name}</strong>?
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
            title: "Produk",
            href: productsIndex().url,
        },
    ],
};
