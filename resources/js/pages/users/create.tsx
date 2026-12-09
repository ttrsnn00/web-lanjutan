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
    create as usersCreate,
    index as usersIndex,
    store as usersStore,
} from "@/routes/users";
import { Head, Link, useForm } from "@inertiajs/react";
import type { FormEvent } from "react";

export default function Create() {
    const form = useForm({
        name: "",
        email: "",
        password: "",
        role: "user",
        phone: "",
        address: "",
        is_active: true,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.submit(usersStore());
    };

    return (
        <>
            <Head title="Tambah User" />

            <div className="flex h-full flex-1 flex-col p-4">
                <Card className="w-full max-w-2xl">
                    <CardHeader>
                        <CardTitle>Tambah User</CardTitle>
                    </CardHeader>

                    <CardContent>
                        <form className="grid gap-6" onSubmit={submit}>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nama</Label>
                                <Input
                                    id="name"
                                    value={form.data.name}
                                    onChange={(e) =>
                                        form.setData("name", e.target.value)
                                    }
                                    placeholder="Masukkan nama"
                                    required
                                />
                                <InputError message={form.errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={form.data.email}
                                    onChange={(e) =>
                                        form.setData("email", e.target.value)
                                    }
                                    placeholder="Masukkan email"
                                    required
                                />
                                <InputError message={form.errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password">Password</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={form.data.password}
                                    onChange={(e) =>
                                        form.setData("password", e.target.value)
                                    }
                                    placeholder="Masukkan password"
                                    required
                                />
                                <InputError message={form.errors.password} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="phone">Nomor Telepon</Label>
                                <Input
                                    id="phone"
                                    value={form.data.phone}
                                    onChange={(e) =>
                                        form.setData("phone", e.target.value)
                                    }
                                    placeholder="Contoh: 08123456789"
                                />
                                <InputError message={form.errors.phone} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="address">Alamat</Label>
                                <Input
                                    id="address"
                                    value={form.data.address}
                                    onChange={(e) =>
                                        form.setData("address", e.target.value)
                                    }
                                    placeholder="Masukkan alamat lengkap"
                                />
                                <InputError message={form.errors.address} />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="role">Role</Label>
                                    <Select
                                        value={form.data.role}
                                        onValueChange={(value) =>
                                            value && form.setData("role", value)
                                        }
                                    >
                                        <SelectTrigger
                                            id="role"
                                            className="w-full"
                                        >
                                            <SelectValue placeholder="Pilih role" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="admin">
                                                Admin
                                            </SelectItem>
                                            <SelectItem value="manager">
                                                Manager
                                            </SelectItem>
                                            <SelectItem value="user">
                                                User
                                            </SelectItem>
                                            <SelectItem value="user-guest">
                                                User Guest
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <InputError message={form.errors.role} />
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
                                                Nonaktif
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
                                    href={usersIndex().url}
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
        { title: "User Management", href: usersIndex().url },
        { title: "Tambah User", href: usersCreate().url },
    ],
};
