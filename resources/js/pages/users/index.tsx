import { useEffect, useRef, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    Eye,
    Loader2,
    Pencil,
    Plus,
    RotateCcw,
    Search,
    Trash2,
} from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";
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
    formatDateTimeId,
    getRoleBadgeVariant,
    type PaginatedResponse,
    type RoleOption,
    type SharedPageProps,
    type UserFilters,
    type UserListItem,
} from "@/types/user";

interface Props {
    users: PaginatedResponse<UserListItem>;
    roleOptions: RoleOption[];
    filters: UserFilters;
    index_url: string;
    c_url: string;
    b_url: string;
}

export default function UsersIndex({
    users,
    roleOptions,
    filters,
    index_url,
    c_url,
    b_url,
}: Props) {
    const { auth, flash } = usePage<SharedPageProps>().props;
    const currentUserRole = auth?.role ?? auth?.user?.role;
    const isAdmin = currentUserRole === "admin";

    const [search, setSearch] = useState(filters.search ?? "");
    const [roleFilter, setRoleFilter] = useState<string>(filters.role || "all");
    const [statusFilter, setStatusFilter] = useState<string>(
        filters.is_active || "all",
    );
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isDeletingBulk, setIsDeletingBulk] = useState(false);

    const isFirstRender = useRef(true);

    const buildQueryParams = (
        nextSearch: string,
        nextRole: string,
        nextStatus: string,
    ): Record<string, string> => {
        const params: Record<string, string> = {};

        if (nextSearch.trim() !== "") {
            params.search = nextSearch.trim();
        }
        if (nextRole !== "all") {
            params.role = nextRole;
        }
        if (nextStatus !== "all") {
            params.is_active = nextStatus;
        }

        return params;
    };

    const navigateWithFilters = (
        nextSearch: string,
        nextRole: string,
        nextStatus: string,
    ) => {
        router.get(
            index_url,
            buildQueryParams(nextSearch, nextRole, nextStatus),
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onStart: () => setIsLoading(true),
                onFinish: () => setIsLoading(false),
            },
        );
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = window.setTimeout(() => {
            navigateWithFilters(search, roleFilter, statusFilter);
        }, 350);

        return () => window.clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    useEffect(() => {
        setSelectedIds([]);
    }, [users.current_page, users.data]);

    const selectableIds = users.data
        .filter((user) => !user.is_self)
        .map((user) => user.id);

    const allSelectableSelected =
        selectableIds.length > 0 &&
        selectableIds.every((id) => selectedIds.includes(id));
    const someSelectableSelected =
        selectableIds.some((id) => selectedIds.includes(id)) &&
        !allSelectableSelected;

    const handleToggleSelectAll = (checked: boolean | "indeterminate") => {
        if (checked === true) {
            setSelectedIds(selectableIds);
        } else {
            setSelectedIds([]);
        }
    };

    const handleToggleRow = (
        userId: number,
        checked: boolean | "indeterminate",
    ) => {
        if (checked === true) {
            setSelectedIds((prev) =>
                prev.includes(userId) ? prev : [...prev, userId],
            );
        } else {
            setSelectedIds((prev) => prev.filter((id) => id !== userId));
        }
    };

    const handleRoleChange = (value: string) => {
        setRoleFilter(value);
        navigateWithFilters(search, value, statusFilter);
    };

    const handleStatusChange = (value: string) => {
        setStatusFilter(value);
        navigateWithFilters(search, roleFilter, value);
    };

    const handleResetFilters = () => {
        setSearch("");
        setRoleFilter("all");
        setStatusFilter("all");
        navigateWithFilters("", "all", "all");
    };

    const handleDelete = (deleteUrl: string) => {
        router.delete(deleteUrl, {
            preserveScroll: true,
            onStart: () => setIsLoading(true),
            onFinish: () => setIsLoading(false),
        });
    };

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) {
            return;
        }

        router.delete(b_url, {
            data: { ids: selectedIds },
            preserveScroll: true,
            onStart: () => {
                setIsDeletingBulk(true);
                setIsLoading(true);
            },
            onSuccess: () => setSelectedIds([]),
            onFinish: () => {
                setIsDeletingBulk(false);
                setIsLoading(false);
            },
        });
    };

    const handlePageChange = (url: string | null) => {
        if (!url) {
            return;
        }

        router.get(
            url,
            {},
            {
                preserveState: true,
                preserveScroll: true,
                onStart: () => setIsLoading(true),
                onFinish: () => setIsLoading(false),
            },
        );
    };

    const hasActiveFilters =
        search.trim() !== "" || roleFilter !== "all" || statusFilter !== "all";
    const pageLinks = users.links.length > 2 ? users.links.slice(1, -1) : [];

    return (
        <>
            <Head title="Manajemen User" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative flex flex-1 flex-col gap-4 overflow-hidden rounded-xl border border-sidebar-border/70 p-6 dark:border-sidebar-border">
                    {/* Header */}
                    <div className="flex flex-col gap-3 border-b border-sidebar-border/70 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-sidebar-border">
                        <div>
                            <h1 className="text-lg font-semibold">
                                Manajemen User
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Kelola data akun, role, kontak, dan status aktif
                                pengguna.
                            </p>
                        </div>

                        {isAdmin && (
                            <Button asChild className="shrink-0">
                                <Link href={c_url}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Tambah User
                                </Link>
                            </Button>
                        )}
                    </div>

                    {/* Flash Feedback */}
                    {flash?.success && (
                        <div
                            role="status"
                            className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
                        >
                            {flash.success}
                        </div>
                    )}
                    {flash?.error && (
                        <div
                            role="alert"
                            className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                        >
                            {flash.error}
                        </div>
                    )}

                    {/* Filter Toolbar */}
                    <div className="flex flex-col gap-3 md:flex-row md:items-center">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                placeholder="Cari nama, email, atau nomor telepon..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9"
                                aria-label="Cari user"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Select
                                value={roleFilter}
                                onValueChange={handleRoleChange}
                            >
                                <SelectTrigger className="w-[170px]">
                                    <SelectValue placeholder="Semua Role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Role
                                    </SelectItem>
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

                            <Select
                                value={statusFilter}
                                onValueChange={handleStatusChange}
                            >
                                <SelectTrigger className="w-[160px]">
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Status
                                    </SelectItem>
                                    <SelectItem value="1">Aktif</SelectItem>
                                    <SelectItem value="0">Nonaktif</SelectItem>
                                </SelectContent>
                            </Select>

                            {hasActiveFilters && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleResetFilters}
                                    disabled={isLoading}
                                >
                                    <RotateCcw className="mr-2 h-4 w-4" />
                                    Reset
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Bulk Action Bar */}
                    {isAdmin && selectedIds.length > 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-muted/50 px-4 py-2.5">
                            <span className="text-sm font-medium">
                                {selectedIds.length} user dipilih
                            </span>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="sm"
                                        disabled={isDeletingBulk}
                                    >
                                        {isDeletingBulk ? (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        ) : (
                                            <Trash2 className="mr-2 h-4 w-4" />
                                        )}
                                        Hapus Terpilih
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>
                                            Konfirmasi Hapus Massal
                                        </AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Apakah Anda yakin ingin menghapus{" "}
                                            <strong>
                                                {selectedIds.length}
                                            </strong>{" "}
                                            user yang dipilih? Tindakan ini
                                            tidak dapat dibatalkan.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>
                                            Batal
                                        </AlertDialogCancel>
                                        <AlertDialogAction
                                            onClick={handleBulkDelete}
                                        >
                                            Hapus Terpilih
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    )}

                    {/* Data Table */}
                    <div className="relative overflow-x-auto rounded-md border">
                        {isLoading && (
                            <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/60 backdrop-blur-[1px]">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Memuat data...
                                </div>
                            </div>
                        )}

                        <Table>
                            <TableHeader>
                                <TableRow>
                                    {isAdmin && (
                                        <TableHead className="w-12">
                                            <Checkbox
                                                checked={
                                                    allSelectableSelected
                                                        ? true
                                                        : someSelectableSelected
                                                          ? "indeterminate"
                                                          : false
                                                }
                                                onCheckedChange={
                                                    handleToggleSelectAll
                                                }
                                                disabled={
                                                    selectableIds.length === 0
                                                }
                                                aria-label="Pilih semua user"
                                            />
                                        </TableHead>
                                    )}
                                    <TableHead className="w-16">ID</TableHead>
                                    <TableHead>Nama</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Telepon</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Dibuat</TableHead>
                                    {isAdmin && (
                                        <TableHead className="text-right">
                                            Aksi
                                        </TableHead>
                                    )}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={isAdmin ? 9 : 7}
                                            className="h-28 text-center text-muted-foreground"
                                        >
                                            {hasActiveFilters
                                                ? "Tidak ada user yang sesuai dengan pencarian atau filter."
                                                : "Belum ada data user."}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    users.data.map((user) => (
                                        <TableRow key={user.id}>
                                            {isAdmin && (
                                                <TableCell>
                                                    <Checkbox
                                                        checked={selectedIds.includes(
                                                            user.id,
                                                        )}
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            handleToggleRow(
                                                                user.id,
                                                                checked,
                                                            )
                                                        }
                                                        disabled={user.is_self}
                                                        aria-label={`Pilih ${user.name}`}
                                                    />
                                                </TableCell>
                                            )}
                                            <TableCell className="font-mono text-xs">
                                                {user.id}
                                            </TableCell>
                                            <TableCell className="font-medium">
                                                <div className="flex items-center gap-2">
                                                    <span>{user.name}</span>
                                                    {user.is_self && (
                                                        <Badge variant="outline">
                                                            Anda
                                                        </Badge>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>{user.email}</TableCell>
                                            <TableCell>
                                                {user.phone ?? (
                                                    <span className="text-muted-foreground">
                                                        -
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={getRoleBadgeVariant(
                                                        user.role,
                                                    )}
                                                >
                                                    {user.role_label}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={
                                                        user.is_active
                                                            ? "default"
                                                            : "secondary"
                                                    }
                                                >
                                                    {user.is_active
                                                        ? "Aktif"
                                                        : "Nonaktif"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                                                {formatDateTimeId(
                                                    user.created_at,
                                                )}
                                            </TableCell>
                                            {isAdmin && (
                                                <TableCell>
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            asChild
                                                            title="Detail user"
                                                        >
                                                            <Link
                                                                href={
                                                                    user.s_url
                                                                }
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                                <span className="sr-only">
                                                                    Detail
                                                                </span>
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            asChild
                                                            title="Edit user"
                                                        >
                                                            <Link
                                                                href={
                                                                    user.e_url
                                                                }
                                                            >
                                                                <Pencil className="h-4 w-4" />
                                                                <span className="sr-only">
                                                                    Edit
                                                                </span>
                                                            </Link>
                                                        </Button>
                                                        <AlertDialog>
                                                            <AlertDialogTrigger
                                                                asChild
                                                            >
                                                                <Button
                                                                    type="button"
                                                                    variant="destructive"
                                                                    size="icon"
                                                                    disabled={
                                                                        user.is_self
                                                                    }
                                                                    title={
                                                                        user.is_self
                                                                            ? "Tidak dapat menghapus akun sendiri"
                                                                            : "Hapus user"
                                                                    }
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                    <span className="sr-only">
                                                                        Hapus
                                                                    </span>
                                                                </Button>
                                                            </AlertDialogTrigger>
                                                            <AlertDialogContent>
                                                                <AlertDialogHeader>
                                                                    <AlertDialogTitle>
                                                                        Konfirmasi
                                                                        Hapus
                                                                    </AlertDialogTitle>
                                                                    <AlertDialogDescription>
                                                                        Apakah
                                                                        Anda
                                                                        yakin
                                                                        ingin
                                                                        menghapus
                                                                        user{" "}
                                                                        <strong>
                                                                            {
                                                                                user.name
                                                                            }
                                                                        </strong>
                                                                        ?
                                                                        Tindakan
                                                                        ini
                                                                        tidak
                                                                        dapat
                                                                        dibatalkan.
                                                                    </AlertDialogDescription>
                                                                </AlertDialogHeader>
                                                                <AlertDialogFooter>
                                                                    <AlertDialogCancel>
                                                                        Batal
                                                                    </AlertDialogCancel>
                                                                    <AlertDialogAction
                                                                        onClick={() =>
                                                                            handleDelete(
                                                                                user.d_url,
                                                                            )
                                                                        }
                                                                    >
                                                                        Hapus
                                                                    </AlertDialogAction>
                                                                </AlertDialogFooter>
                                                            </AlertDialogContent>
                                                        </AlertDialog>
                                                    </div>
                                                </TableCell>
                                            )}
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                        <p className="text-sm text-muted-foreground">
                            {users.total > 0
                                ? `Menampilkan ${users.from ?? 0}–${users.to ?? 0} dari ${users.total} user`
                                : "Total 0 user"}
                        </p>

                        {users.last_page > 1 && (
                            <Pagination className="mx-0 w-auto">
                                <PaginationContent>
                                    <PaginationItem>
                                        <PaginationPrevious
                                            href={users.prev_page_url ?? "#"}
                                            aria-disabled={!users.prev_page_url}
                                            className={
                                                !users.prev_page_url
                                                    ? "pointer-events-none opacity-50"
                                                    : ""
                                            }
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handlePageChange(
                                                    users.prev_page_url,
                                                );
                                            }}
                                        />
                                    </PaginationItem>

                                    {pageLinks.map((link, idx) => (
                                        <PaginationItem
                                            key={`${link.label}-${idx}`}
                                        >
                                            {link.label === "..." ? (
                                                <PaginationEllipsis />
                                            ) : (
                                                <PaginationLink
                                                    href={link.url ?? "#"}
                                                    isActive={link.active}
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        handlePageChange(
                                                            link.url,
                                                        );
                                                    }}
                                                >
                                                    {link.label}
                                                </PaginationLink>
                                            )}
                                        </PaginationItem>
                                    ))}

                                    <PaginationItem>
                                        <PaginationNext
                                            href={users.next_page_url ?? "#"}
                                            aria-disabled={!users.next_page_url}
                                            className={
                                                !users.next_page_url
                                                    ? "pointer-events-none opacity-50"
                                                    : ""
                                            }
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handlePageChange(
                                                    users.next_page_url,
                                                );
                                            }}
                                        />
                                    </PaginationItem>
                                </PaginationContent>
                            </Pagination>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

UsersIndex.layout = {
    breadcrumbs: [
        {
            title: "Manajemen User",
            href: "/users",
        },
    ],
};
