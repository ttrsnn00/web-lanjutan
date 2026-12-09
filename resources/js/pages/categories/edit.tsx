import InputError from "@/components/input-error";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    index as categoriesIndex,
    update as categoriesUpdate,
} from "@/routes/categories";
import { Head, Link, useForm } from "@inertiajs/react";
import type { FormEvent } from "react";

type Category = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
};

interface Props {
    category: Category;
}

export default function Edit({ category }: Props) {
    const form = useForm({
        name: category.name,
        description: category.description ?? "",
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put(categoriesUpdate({ category: category.id }).url);
    };

    return (
        <>
            <Head title={`Edit Kategori - ${category.name}`} />

            <div className="flex h-full flex-1 flex-col p-4">
                <Card className="w-full max-w-2xl">
                    <CardHeader>
                        <CardTitle>Edit Kategori</CardTitle>
                    </CardHeader>

                    <CardContent>
                        <form className="grid gap-6" onSubmit={submit}>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nama Kategori</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    value={form.data.name}
                                    onChange={(e) =>
                                        form.setData("name", e.target.value)
                                    }
                                    placeholder="Masukkan nama kategori"
                                    required
                                />
                                <InputError message={form.errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="description">Deskripsi</Label>
                                <textarea
                                    id="description"
                                    name="description"
                                    rows={4}
                                    value={form.data.description}
                                    onChange={(e) =>
                                        form.setData(
                                            "description",
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Masukkan deskripsi kategori (opsional)"
                                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                />
                                <InputError message={form.errors.description} />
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
                                    href={categoriesIndex().url}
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
        { title: "Kategori", href: categoriesIndex().url },
        { title: "Edit Kategori", href: "#" },
    ],
};
