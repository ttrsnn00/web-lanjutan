import { Head, Link, useForm } from "@inertiajs/react";
import { ArrowLeft, Loader2, Save } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import type { CategoryFormData } from "@/types/catalog";

interface Props {
    index_url: string;
    store_url: string;
}

export default function CategoriesCreate({ index_url, store_url }: Props) {
    const { data, setData, post, processing, errors } =
        useForm<CategoryFormData>({
            name: "",
            description: "",
        });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        post(store_url);
    };

    return (
        <>
            <Head title="Tambah Kategori - Manajemen Kategori" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <Card className="border-sidebar-border/70 dark:border-sidebar-border">
                    <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-sidebar-border/70 dark:border-sidebar-border">
                        <div className="space-y-1">
                            <CardTitle className="text-lg">
                                Tambah Kategori Baru
                            </CardTitle>
                            <CardDescription>
                                Tambahkan kategori baru untuk mengelompokkan
                                produk tanaman dan bibit.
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
                            {/* Nama Kategori */}
                            <div className="space-y-1.5">
                                <Label htmlFor="name">Nama Kategori</Label>
                                <Input
                                    id="name"
                                    type="text"
                                    placeholder="Contoh: Tanaman Hias Daun"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData("name", e.target.value)
                                    }
                                    aria-invalid={Boolean(errors.name)}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Slug URL akan dibuat otomatis dari nama
                                    kategori.
                                </p>
                                {errors.name && (
                                    <p className="text-xs text-destructive">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            {/* Deskripsi */}
                            <div className="space-y-1.5">
                                <Label htmlFor="description">
                                    Deskripsi{" "}
                                    <span className="font-normal text-muted-foreground">
                                        (Opsional)
                                    </span>
                                </Label>
                                <Textarea
                                    id="description"
                                    rows={4}
                                    placeholder="Masukkan penjelasan singkat mengenai kategori ini..."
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

CategoriesCreate.layout = {
    breadcrumbs: [
        {
            title: "Manajemen Kategori",
            href: "/categories",
        },
        {
            title: "Tambah",
            href: "/categories/create",
        },
    ],
};
