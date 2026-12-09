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
    create as productsCreate,
    index as productsIndex,
    store as productsStore,
} from "@/routes/products";
import { Head, Link, useForm } from "@inertiajs/react";
import type { FormEvent } from "react";

type CategoryOption = {
    id: number;
    name: string;
};

interface Props {
    categories: CategoryOption[];
}

export default function Create({ categories }: Props) {
    const form = useForm({
        category_id: categories[0] ? String(categories[0].id) : "",
        name: "",
        product_type: "bibit",
        plant_size: "",
        growing_medium: "",
        care_guide: "",
        price: "",
        stock: "0",
        description: "",
        image: null as File | null,
        is_active: true,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(productsStore().url, {
            forceFormData: true,
        });
    };

    return (
        <>
            <Head title="Tambah Produk" />

            <div className="flex h-full flex-1 flex-col p-4">
                <Card className="w-full max-w-3xl">
                    <CardHeader>
                        <CardTitle>Tambah Produk</CardTitle>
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
                                        placeholder="Contoh: Monstera Deliciosa"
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
                                        placeholder="25000"
                                        required
                                    />
                                    <InputError message={form.errors.price} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="stock">Stok Awal</Label>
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
                                        placeholder="Contoh: 20 - 30 cm / Polybag 15"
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
                                        placeholder="Contoh: Sekam bakar & tanah humus"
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
                                    placeholder="Deskripsi singkat produk..."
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
                                    placeholder="Instruksi penyiraman, cahaya, pemupukan..."
                                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                />
                                <InputError message={form.errors.care_guide} />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="image">Gambar Produk</Label>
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
                                        : "Simpan"}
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

Create.layout = {
    breadcrumbs: [
        { title: "Produk", href: productsIndex().url },
        { title: "Tambah Produk", href: productsCreate().url },
    ],
};
