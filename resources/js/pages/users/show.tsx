import { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import { ArrowLeft, Loader2, Pencil, Trash2 } from "lucide-react";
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
    getRoleBadgeVariant,
    type UserDetail,
} from "@/types/user";

interface Props {
    user: UserDetail;
    index_url: string;
    e_url: string;
    d_url: string;
}

export default function UsersShow({ user, index_url, e_url, d_url }: Props) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = () => {
        router.delete(d_url, {
            onStart: () => setIsDeleting(true),
            onFinish: () => setIsDeleting(false),
        });
    };

    return (
        <>
            <Head title={`Detail ${user.name} - Manajemen User`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <Card className="border-sidebar-border/70 dark:border-sidebar-border">
                    <CardHeader className="flex flex-col gap-3 border-b border-sidebar-border/70 sm:flex-row sm:items-center sm:justify-between dark:border-sidebar-border">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <CardTitle className="text-lg">
                                    {user.name}
                                </CardTitle>
                                <Badge variant={getRoleBadgeVariant(user.role)}>
                                    {user.role_label}
                                </Badge>
                                <Badge
                                    variant={
                                        user.is_active ? "default" : "secondary"
                                    }
                                >
                                    {user.is_active ? "Aktif" : "Nonaktif"}
                                </Badge>
                                {user.is_self && (
                                    <Badge variant="outline">Akun Anda</Badge>
                                )}
                            </div>
                            <CardDescription>
                                Informasi lengkap akun pengguna ID #{user.id}.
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
                        <dl className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1 rounded-md border p-4">
                                <dt className="text-xs font-medium text-muted-foreground">
                                    Email
                                </dt>
                                <dd className="text-sm font-medium">
                                    {user.email}
                                </dd>
                            </div>

                            <div className="space-y-1 rounded-md border p-4">
                                <dt className="text-xs font-medium text-muted-foreground">
                                    Nomor Telepon
                                </dt>
                                <dd className="text-sm font-medium">
                                    {user.phone ?? (
                                        <span className="font-normal text-muted-foreground">
                                            Belum diisi
                                        </span>
                                    )}
                                </dd>
                            </div>

                            <div className="space-y-1 rounded-md border p-4 sm:col-span-2">
                                <dt className="text-xs font-medium text-muted-foreground">
                                    Alamat
                                </dt>
                                <dd className="whitespace-pre-line text-sm font-medium">
                                    {user.address ?? (
                                        <span className="font-normal text-muted-foreground">
                                            Belum diisi
                                        </span>
                                    )}
                                </dd>
                            </div>

                            <div className="space-y-1 rounded-md border p-4">
                                <dt className="text-xs font-medium text-muted-foreground">
                                    Verifikasi Email
                                </dt>
                                <dd className="text-sm font-medium">
                                    {user.email_verified_at
                                        ? formatDateTimeId(
                                              user.email_verified_at,
                                          )
                                        : "Belum terverifikasi"}
                                </dd>
                            </div>

                            <div className="space-y-1 rounded-md border p-4">
                                <dt className="text-xs font-medium text-muted-foreground">
                                    Tanggal Dibuat
                                </dt>
                                <dd className="text-sm font-medium">
                                    {formatDateTimeId(user.created_at)}
                                </dd>
                            </div>

                            <div className="space-y-1 rounded-md border p-4 sm:col-span-2">
                                <dt className="text-xs font-medium text-muted-foreground">
                                    Terakhir Diperbarui
                                </dt>
                                <dd className="text-sm font-medium">
                                    {formatDateTimeId(user.updated_at)}
                                </dd>
                            </div>
                        </dl>
                    </CardContent>

                    <CardFooter className="flex items-center gap-2 border-t border-sidebar-border/70 pt-4 dark:border-sidebar-border">
                        <Button asChild>
                            <Link href={e_url}>
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit User
                            </Link>
                        </Button>

                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button
                                    type="button"
                                    variant="destructive"
                                    disabled={user.is_self || isDeleting}
                                    title={
                                        user.is_self
                                            ? "Tidak dapat menghapus akun Anda sendiri"
                                            : "Hapus user"
                                    }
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
                                        Apakah Anda yakin ingin menghapus user{" "}
                                        <strong>{user.name}</strong>? Tindakan
                                        ini tidak dapat dibatalkan.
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

UsersShow.layout = {
    breadcrumbs: [
        {
            title: "Manajemen User",
            href: "/users",
        },
        {
            title: "Detail",
            href: "#",
        },
    ],
};
