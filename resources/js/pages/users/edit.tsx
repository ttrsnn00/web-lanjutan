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
    RoleOption,
    UserEditData,
    UserFormData,
    UserRole,
} from "@/types/user";

interface Props {
    user: UserEditData;
    roleOptions: RoleOption[];
    index_url: string;
    show_url: string;
    update_url: string;
}

export default function UsersEdit({
    user,
    roleOptions,
    index_url,
    show_url,
    update_url,
}: Props) {
    const { data, setData, put, processing, errors } = useForm<UserFormData>({
        name: user.name ?? "",
        email: user.email ?? "",
        password: "",
        role: user.role,
        phone: user.phone ?? "",
        address: user.address ?? "",
        is_active: Boolean(user.is_active),
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        put(update_url);
    };

    return (
        <>
            <Head title="Edit User - Manajemen User" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <Card className="border-sidebar-border/70 dark:border-sidebar-border">
                    <CardHeader className="flex flex-col gap-3 border-b border-sidebar-border/70 sm:flex-row sm:items-center sm:justify-between dark:border-sidebar-border">
                        <div className="space-y-1">
                            <CardTitle className="text-lg">Edit User</CardTitle>
                            <CardDescription>
                                Perbarui informasi data user di bawah ini.
                            </CardDescription>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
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
                            <div className="grid gap-4 md:grid-cols-2">
                                {/* Nama Lengkap */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="name">Nama Lengkap</Label>
                                    <Input
                                        id="name"
                                        type="text"
                                        placeholder="Masukkan nama lengkap..."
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

                                {/* Email */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="nama@domain.com"
                                        value={data.email}
                                        onChange={(e) =>
                                            setData("email", e.target.value)
                                        }
                                        aria-invalid={Boolean(errors.email)}
                                    />
                                    {errors.email && (
                                        <p className="text-xs text-destructive">
                                            {errors.email}
                                        </p>
                                    )}
                                </div>

                                {/* Password */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="password">
                                        Password{" "}
                                        <span className="font-normal text-muted-foreground">
                                            (Kosongkan jika tidak diubah)
                                        </span>
                                    </Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        placeholder="Minimal 8 karakter"
                                        value={data.password}
                                        onChange={(e) =>
                                            setData("password", e.target.value)
                                        }
                                        aria-invalid={Boolean(errors.password)}
                                    />
                                    {errors.password && (
                                        <p className="text-xs text-destructive">
                                            {errors.password}
                                        </p>
                                    )}
                                </div>

                                {/* Role */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="role">Role</Label>
                                    <Select
                                        value={data.role || undefined}
                                        onValueChange={(value) =>
                                            setData("role", value as UserRole)
                                        }
                                    >
                                        <SelectTrigger
                                            id="role"
                                            className="w-full"
                                            aria-invalid={Boolean(errors.role)}
                                        >
                                            <SelectValue placeholder="Pilih role" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {roleOptions.map((option) => (
                                                <SelectItem
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.role && (
                                        <p className="text-xs text-destructive">
                                            {errors.role}
                                        </p>
                                    )}
                                </div>

                                {/* Telepon */}
                                <div className="space-y-1.5 md:col-span-2">
                                    <Label htmlFor="phone">
                                        Nomor Telepon{" "}
                                        <span className="font-normal text-muted-foreground">
                                            (Opsional)
                                        </span>
                                    </Label>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        placeholder="Contoh: 081234567890"
                                        value={data.phone}
                                        onChange={(e) =>
                                            setData("phone", e.target.value)
                                        }
                                        aria-invalid={Boolean(errors.phone)}
                                    />
                                    {errors.phone && (
                                        <p className="text-xs text-destructive">
                                            {errors.phone}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Alamat */}
                            <div className="space-y-1.5">
                                <Label htmlFor="address">
                                    Alamat{" "}
                                    <span className="font-normal text-muted-foreground">
                                        (Opsional)
                                    </span>
                                </Label>
                                <Textarea
                                    id="address"
                                    rows={3}
                                    placeholder="Masukkan alamat lengkap..."
                                    value={data.address}
                                    onChange={(e) =>
                                        setData("address", e.target.value)
                                    }
                                    aria-invalid={Boolean(errors.address)}
                                />
                                {errors.address && (
                                    <p className="text-xs text-destructive">
                                        {errors.address}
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
                                        Menandai status data user sebagai aktif
                                        atau nonaktif.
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

UsersEdit.layout = {
    breadcrumbs: [
        {
            title: "Manajemen User",
            href: "/users",
        },
        {
            title: "Edit",
            href: "#",
        },
    ],
};
