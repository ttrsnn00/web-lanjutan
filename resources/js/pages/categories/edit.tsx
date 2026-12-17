import { Head, Link, useForm } from "@inertiajs/react";
import { ArrowLeft, Eye, Loader2, Save } from "lucide-react";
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
import type { CategoryEditData, CategoryFormData } from "@/types/catalog";

interface Props {
    category: CategoryEditData;
    index_url: string;
    show_url: string;
    update_url: string;
}

export default function CategoriesEdit({
    category,
    index_url,
    show_url,
    update_url,
}: Props) {
    const { data, setData, put, processing, errors } =
        useForm<CategoryFormData>({
            name: category.name ?? "",
            description: category.description ?? "",
        });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        put(update_url);
    };

    return (
        <>
            <Head title="Edit Kategori - Manajemen Kategori" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <Card className="border-sidebar-border/70 dark:border-sidebar-border">
                    <CardHeader className="flex flex-col gap-3 border-b border-sidebar-border/70 sm:flex-row sm:items-center sm:justify-between dark:border-sidebar-border">
                        <div className="space-y-1">
                            <CardTitle className="text-lg">
                                Edit Kategori
                            </CardTitle>
                            <CardDescription>
                                Perbarui informasi kategori di bawah ini.
                            </CardDescription>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                            <Button variant="ghost" asChild>
                                <Link href={show_url}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    Lihat Detail
                                </Link>
                            </Button>
                            <Button variant="outline" asChild>
                                <Link href={index_url}>
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Kembali
                                </Link>
                            </Button>
                        </div>
                    </CardHeader>

                    <form onSubmit={handleSubmit}>
                        <CardContent className="space-y-4 pt-6">
                            {/* Nama Kategori */}
                            <div className="space-y-1.5">
                                <Label htmlFor="name">Nama Kategori</Label>
                                <Input
                                    id="name"
                                    type="text"
                                    placeholder="Masukkan nama kategori..."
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

                            {/* Slug saat ini (otomatis, hanya baca) */}
                            <div className="space-y-1.5">
                                <Label htmlFor="slug-preview">
                                    Slug Saat Ini
                                </Label>
                                <Input
                                    id="slug-preview"
                                    type="text"
                                    value={category.slug}
                                    readOnly
                                    disabled
                                    className="font-mono text-xs"
                                />
                                <p className="text-xs text-muted-foreground">
                                    Slug akan diperbarui otomatis jika nama
                                    kategori diubah.
                                </p>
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
                                {processing
                                    ? "Memperbarui..."
                                    : "Simpan Perubahan"}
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

CategoriesEdit.layout = {
    breadcrumbs: [
        {
            title: "Manajemen Kategori",
            href: "/categories",
        },
        {
            title: "Edit",
            href: "#",
        },
    ],
};
