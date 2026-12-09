import InputError from "@/components/input-error";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    index as productsIndex,
    update as productsUpdate,
} from "@/routes/products";
import { Head, Link, useForm } from "@inertiajs/react";
import type { FormEvent } from "react";

type CategoryOption = {
    id: number;
    name: string;
};

type Product = {
    id: number;
    category_id: number;
    name: string;
    product_type: string;
    plant_size: string | null;
    growing_medium: string | null;
    care_guide: string | null;
    price: number;
    stock: number;
    description: string | null;
    image_url: string | null;
    is_active: boolean;
};

interface Props {
    product: Product;
    categories: CategoryOption[];
}

export default function Edit({ product, categories }: Props) {
    const form = useForm({
        _method: "put",
        category_id: String(product.category_id),
        name: product.name,
        product_type: product.product_type,
        plant_size: product.plant_size ?? "",
        growing_medium: product.growing_medium ?? "",
        care_guide: product.care_guide ?? "",
        price: String(product.price),
        stock: String(product.stock),
        description: product.description ?? "",
        image: null as File | null,
        is_active: product.is_active,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(productsUpdate({ product: product.id }).url, {
            forceFormData: true,
        });
    };

    return (
        <>
            <Head title={`Edit Produk - ${product.name}`} />

            <div className="flex h-full flex-1 flex-col p-4">
                <Card className="w-full max-w-3xl">
                    <CardHeader>
                        <CardTitle>Edit Produk</CardTitle>
                    </CardHeader>

                    <CardContent>
                        <form className="grid gap-6" onSubmit={submit}>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Nama Produk</Label>
                                    <Input
                                        id="name"
                                        value={form.data.name}
                                        onChange={(e) =>
                                            form.setData("name", e.target.value)
                                        }
                                        required
                                    />
                                    <InputError message={form.errors.name} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="category_id">
                                        Kategori
                                    </Label>
                                    <Select
                                        value={form.data.category_id}
                                        onValueChange={(value) =>
                                            value &&
                                            form.setData("category_id", value)
                                        }
                                    >
                                        <SelectTrigger
                                            id="category_id"
                                            className="w-full"
                                        >
                                            <SelectValue placeholder="Pilih kategori" />
                                        </SelectTrigger>
                                        <SelectContent>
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
                                    <InputError
                                        message={form.errors.category_id}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div className="grid gap-2">
                                    <Label htmlFor="product_type">
                                        Tipe Produk
                                    </Label>
                                    <Select
                                        value={form.data.product_type}
                                        onValueChange={(value) =>
                                            value &&
                                            form.setData("product_type", value)
                                        }
                                    >
                                        <SelectTrigger
                                            id="product_type"
                                            className="w-full"
                                        >
                                            <SelectValue placeholder="Pilih tipe" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="bibit">
                                                Bibit
                                            </SelectItem>
                                            <SelectItem value="tanaman_jadi">
                                                Tanaman Jadi
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <InputError
                                        message={form.errors.product_type}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="price">Harga (Rp)</Label>
                                    <Input
                                        id="price"
                                        type="number"
                                        min="0"
                                        step="100"
                                        value={form.data.price}
                                        onChange={(e) =>
                                            form.setData(
                                                "price",
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    <InputError message={form.errors.price} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="stock">Stok</Label>
                                    <Input
                                        id="stock"
                                        type="number"
                                        min="0"
                                        value={form.data.stock}
                                        onChange={(e) =>
                                            form.setData(
                                                "stock",
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    <InputError message={form.errors.stock} />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="plant_size">
                                        Ukuran Tanaman
                                    </Label>
                                    <Input
                                        id="plant_size"
                                        value={form.data.plant_size}
                                        onChange={(e) =>
                                            form.setData(
                                                "plant_size",
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.plant_size}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="growing_medium">
                                        Media Tanam
                                    </Label>
                                    <Input
                                        id="growing_medium"
                                        value={form.data.growing_medium}
                                        onChange={(e) =>
                                            form.setData(
                                                "growing_medium",
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.growing_medium}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="description">Deskripsi</Label>
                                <textarea
                                    id="description"
                                    rows={3}
                                    value={form.data.description}
                                    onChange={(e) =>
                                        form.setData(
                                            "description",
                                            e.target.value,
                                        )
                                    }
                                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                />
                                <InputError message={form.errors.description} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="care_guide">
                                    Panduan Perawatan
                                </Label>
                                <textarea
                                    id="care_guide"
                                    rows={3}
                                    value={form.data.care_guide}
                                    onChange={(e) =>
                                        form.setData(
                                            "care_guide",
                                            e.target.value,
                                        )
                                    }
                                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                />
                                <InputError message={form.errors.care_guide} />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="image">
                                        Gambar Produk{" "}
                                        <span className="text-xs text-muted-foreground">
                                            (Opsional)
                                        </span>
                                    </Label>
                                    {product.image_url && (
                                        <img
                                            src={product.image_url}
                                            alt={product.name}
                                            className="h-20 w-20 rounded-md border object-cover"
                                        />
                                    )}
                                    <Input
                                        id="image"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={(e) =>
                                            form.setData(
                                                "image",
                                                e.target.files?.[0] ?? null,
                                            )
                                        }
                                    />
                                    <InputError message={form.errors.image} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="is_active">Status</Label>
                                    <Select
                                        value={form.data.is_active ? "1" : "0"}
                                        onValueChange={(value) =>
                                            value !== null &&
                                            form.setData(
                                                "is_active",
                                                value === "1",
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="is_active"
                                            className="w-full"
                                        >
                                            <SelectValue placeholder="Pilih status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="1">
                                                Aktif
                                            </SelectItem>
                                            <SelectItem value="0">
                                                Arsip / Nonaktif
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <InputError
                                        message={form.errors.is_active}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                >
                                    {form.processing
                                        ? "Menyimpan..."
                                        : "Simpan Perubahan"}
                                </Button>
                                <Link
                                    href={productsIndex().url}
                                    className={buttonVariants({
                                        variant: "outline",
                                    })}
                                >
                                    Batal
                                </Link>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Edit.layout = {
    breadcrumbs: [
        { title: "Produk", href: productsIndex().url },
        { title: "Edit Produk", href: "#" },
    ],
};
