import { useEffect, useRef, useState } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import { ArrowLeft, ImagePlus, Loader2, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type {
    CategoryOption,
    ProductCreateFormData,
    ProductType,
    SelectOption,
} from "@/types/catalog";

interface Props {
    categoryOptions: CategoryOption[];
    productTypeOptions: SelectOption<ProductType>[];
    index_url: string;
    store_url: string;
}

export default function ProductsCreate({
    categoryOptions,
    productTypeOptions,
    index_url,
    store_url,
}: Props) {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const { data, setData, post, processing, errors, transform } =
        useForm<ProductCreateFormData>({
            category_id: "",
            name: "",
            product_type: "",
            plant_size: "",
            growing_medium: "",
            care_guide: "",
            price: "",
            stock: "0",
            low_stock_threshold: "5",
            description: "",
            image: null,
            is_active: true,
        });

    useEffect(() => {
        if (!data.image) {
            setPreviewUrl(null);
            return;
        }

        const objectUrl = URL.createObjectURL(data.image);
        setPreviewUrl(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [data.image]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        setData("image", file);
    };

    const handleClearImage = () => {
        setData("image", null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        transform((current) => {
            const payload: Record<string, unknown> = {
                ...current,
                is_active: current.is_active ? 1 : 0,
            };

            if (!(current.image instanceof File)) {
                delete payload.image;
            }

            return payload as ProductCreateFormData;
        });

        post(store_url, {
            forceFormData: true,
        });
    };

    return (
        <>
            <Head title="Tambah Produk - Manajemen Produk" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <Card className="border-sidebar-border/70 dark:border-sidebar-border">
                    <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-sidebar-border/70 dark:border-sidebar-border">
                        <div className="space-y-1">
                            <CardTitle className="text-lg">
                                Tambah Produk Baru
                            </CardTitle>
                            <CardDescription>
                                Isikan informasi produk tanaman atau bibit di
                                bawah ini.
                            </CardDescription>
                        </div>
                        <Button variant="outline" asChild className="shrink-0">
                            <Link href={index_url}>
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali
                            </Link>
                        </Button>
                    </CardHeader>

                    <form onSubmit={handleSubmit}>
                        <CardContent className="space-y-4 pt-6">
                            <div className="grid gap-4 md:grid-cols-2">
                                {/* Nama Produk */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="name">Nama Produk</Label>
                                    <Input
                                        id="name"
                                        type="text"
                                        placeholder="Contoh: Monstera Deliciosa"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData("name", e.target.value)
                                        }
                                        aria-invalid={Boolean(errors.name)}
                                    />
                                    {errors.name && (
                                        <p className="text-xs text-destructive">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                {/* Kategori */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="category_id">
                                        Kategori
                                    </Label>
                                    <Select
                                        value={data.category_id || undefined}
                                        onValueChange={(value) =>
                                            setData("category_id", value)
                                        }
                                    >
                                        <SelectTrigger
                                            id="category_id"
                                            className="w-full"
                                            aria-invalid={Boolean(
                                                errors.category_id,
                                            )}
                                        >
                                            <SelectValue placeholder="Pilih kategori" />
                                        </SelectTrigger>
                                        <SelectContent>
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
                                    {errors.category_id && (
                                        <p className="text-xs text-destructive">
                                            {errors.category_id}
                                        </p>
                                    )}
                                </div>

                                {/* Jenis Produk */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="product_type">
                                        Jenis Produk
                                    </Label>
                                    <Select
                                        value={data.product_type || undefined}
                                        onValueChange={(value) =>
                                            setData(
                                                "product_type",
                                                value as ProductType,
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="product_type"
                                            className="w-full"
                                            aria-invalid={Boolean(
                                                errors.product_type,
                                            )}
                                        >
                                            <SelectValue placeholder="Pilih jenis produk" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {productTypeOptions.map(
                                                (option) => (
                                                    <SelectItem
                                                        key={option.value}
                                                        value={option.value}
                                                    >
                                                        {option.label}
                                                    </SelectItem>
                                                ),
                                            )}
                                        </SelectContent>
                                    </Select>
                                    {errors.product_type && (
                                        <p className="text-xs text-destructive">
                                            {errors.product_type}
                                        </p>
                                    )}
                                </div>

                                {/* Harga */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="price">Harga (Rp)</Label>
                                    <Input
                                        id="price"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        placeholder="Contoh: 75000"
                                        value={data.price}
                                        onChange={(e) =>
                                            setData("price", e.target.value)
                                        }
                                        aria-invalid={Boolean(errors.price)}
                                    />
                                    {errors.price && (
                                        <p className="text-xs text-destructive">
                                            {errors.price}
                                        </p>
                                    )}
                                </div>

                                {/* Stok */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="stock">Stok</Label>
                                    <Input
                                        id="stock"
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={data.stock}
                                        onChange={(e) =>
                                            setData("stock", e.target.value)
                                        }
                                        aria-invalid={Boolean(errors.stock)}
                                    />
                                    {errors.stock && (
                                        <p className="text-xs text-destructive">
                                            {errors.stock}
                                        </p>
                                    )}
                                </div>

                                {/* Batas Stok Menipis */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="low_stock_threshold">
                                        Batas Stok Menipis
                                    </Label>
                                    <Input
                                        id="low_stock_threshold"
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={data.low_stock_threshold}
                                        onChange={(e) =>
                                            setData(
                                                "low_stock_threshold",
                                                e.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            errors.low_stock_threshold,
                                        )}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Status otomatis menjadi &ldquo;Stok
                                        Menipis&rdquo; saat stok &le; batas ini.
                                    </p>
                                    {errors.low_stock_threshold && (
                                        <p className="text-xs text-destructive">
                                            {errors.low_stock_threshold}
                                        </p>
                                    )}
                                </div>

                                {/* Ukuran Tanaman */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="plant_size">
                                        Ukuran Tanaman{" "}
                                        <span className="font-normal text-muted-foreground">
                                            (Opsional)
                                        </span>
                                    </Label>
                                    <Input
                                        id="plant_size"
                                        type="text"
                                        placeholder="Contoh: 25–35 cm / Polybag 20"
                                        value={data.plant_size}
                                        onChange={(e) =>
                                            setData(
                                                "plant_size",
                                                e.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            errors.plant_size,
                                        )}
                                    />
                                    {errors.plant_size && (
                                        <p className="text-xs text-destructive">
                                            {errors.plant_size}
                                        </p>
                                    )}
                                </div>

                                {/* Media Tanam */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="growing_medium">
                                        Media Tanam{" "}
                                        <span className="font-normal text-muted-foreground">
                                            (Opsional)
                                        </span>
                                    </Label>
                                    <Input
                                        id="growing_medium"
                                        type="text"
                                        placeholder="Contoh: Sekam bakar & kompos"
                                        value={data.growing_medium}
                                        onChange={(e) =>
                                            setData(
                                                "growing_medium",
                                                e.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            errors.growing_medium,
                                        )}
                                    />
                                    {errors.growing_medium && (
                                        <p className="text-xs text-destructive">
                                            {errors.growing_medium}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Deskripsi */}
                            <div className="space-y-1.5">
                                <Label htmlFor="description">
                                    Deskripsi Produk{" "}
                                    <span className="font-normal text-muted-foreground">
                                        (Opsional)
                                    </span>
                                </Label>
                                <Textarea
                                    id="description"
                                    rows={3}
                                    placeholder="Jelaskan ciri dan keunggulan produk..."
                                    value={data.description}
                                    onChange={(e) =>
                                        setData("description", e.target.value)
                                    }
                                    aria-invalid={Boolean(errors.description)}
                                />
                                {errors.description && (
                                    <p className="text-xs text-destructive">
                                        {errors.description}
                                    </p>
                                )}
                            </div>

                            {/* Panduan Perawatan */}
                            <div className="space-y-1.5">
                                <Label htmlFor="care_guide">
                                    Panduan Perawatan{" "}
                                    <span className="font-normal text-muted-foreground">
                                        (Opsional)
                                    </span>
                                </Label>
                                <Textarea
                                    id="care_guide"
                                    rows={3}
                                    placeholder="Contoh: Siram 2 hari sekali, tempatkan di area teduh..."
                                    value={data.care_guide}
                                    onChange={(e) =>
                                        setData("care_guide", e.target.value)
                                    }
                                    aria-invalid={Boolean(errors.care_guide)}
                                />
                                {errors.care_guide && (
                                    <p className="text-xs text-destructive">
                                        {errors.care_guide}
                                    </p>
                                )}
                            </div>

                            {/* Upload Foto Produk */}
                            <div className="space-y-2 rounded-md border p-4">
                                <Label htmlFor="image">
                                    Foto Produk{" "}
                                    <span className="font-normal text-muted-foreground">
                                        (Opsional, JPG/PNG/WEBP, maks. 2 MB)
                                    </span>
                                </Label>
                                <Input
                                    ref={fileInputRef}
                                    id="image"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleFileChange}
                                    aria-invalid={Boolean(errors.image)}
                                />
                                {previewUrl ? (
                                    <div className="relative inline-block pt-2">
                                        <img
                                            src={previewUrl}
                                            alt="Pratinjau foto produk"
                                            className="h-36 w-36 rounded-md border object-cover"
                                        />
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="icon"
                                            className="absolute top-0 -right-2 h-6 w-6 rounded-full"
                                            onClick={handleClearImage}
                                            title="Hapus pilihan gambar"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                            <span className="sr-only">
                                                Hapus pilihan gambar
                                            </span>
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
                                        <ImagePlus className="h-4 w-4" />
                                        Belum ada foto dipilih.
                                    </div>
                                )}
                                {errors.image && (
                                    <p className="text-xs text-destructive">
                                        {errors.image}
                                    </p>
                                )}
                            </div>

                            {/* Status Aktif */}
                            <div className="flex items-center justify-between rounded-md border p-4">
                                <div className="space-y-0.5">
                                    <Label htmlFor="is_active">
                                        Status Aktif
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        Menandai produk sebagai aktif atau
                                        nonaktif di katalog.
                                    </p>
                                </div>
                                <Switch
                                    id="is_active"
                                    checked={data.is_active}
                                    onCheckedChange={(checked) =>
                                        setData("is_active", checked)
                                    }
                                />
                            </div>
                            {errors.is_active && (
                                <p className="text-xs text-destructive">
                                    {errors.is_active}
                                </p>
                            )}
                        </CardContent>

                        <CardFooter className="flex items-center gap-2 border-t border-sidebar-border/70 pt-4 dark:border-sidebar-border">
                            <Button type="submit" disabled={processing}>
                                {processing ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                    <Save className="mr-2 h-4 w-4" />
                                )}
                                {processing ? "Menyimpan..." : "Simpan"}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                asChild
                                disabled={processing}
                            >
                                <Link href={index_url}>Batal</Link>
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
            </div>
        </>
    );
}

ProductsCreate.layout = {
    breadcrumbs: [
        {
            title: "Manajemen Produk",
            href: "/products",
        },
        {
            title: "Tambah",
            href: "/products/create",
        },
    ],
};
