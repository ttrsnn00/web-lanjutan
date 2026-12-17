export type UserRole = "admin" | "customer" | "user-guest";

export interface RoleOption {
    value: UserRole;
    label: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedResponse<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    prev_page_url: string | null;
    next_page_url: string | null;
    links: PaginationLink[];
}

export interface UserListItem {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    role_label: string;
    phone: string | null;
    is_active: boolean;
    is_self: boolean;
    created_at: string | null;
    s_url: string;
    e_url: string;
    d_url: string;
}

export interface UserDetail {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    role_label: string;
    phone: string | null;
    address: string | null;
    is_active: boolean;
    is_self: boolean;
    email_verified_at: string | null;
    created_at: string | null;
    updated_at: string | null;
}

export interface UserEditData {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    phone: string | null;
    address: string | null;
    is_active: boolean;
}

export interface UserFormData {
    name: string;
    email: string;
    password: string;
    role: UserRole | "";
    phone: string;
    address: string;
    is_active: boolean;
}

export interface UserFilters {
    search: string;
    role: UserRole | "all";
    is_active: "all" | "1" | "0";
}

export interface FlashMessages {
    success?: string | null;
    error?: string | null;
}

export interface SharedPageProps {
    auth?: {
        role?: UserRole | string;
        user?: {
            id?: number;
            role?: UserRole | string;
        };
    };
    flash?: FlashMessages;
}

export function getRoleBadgeVariant(
    role: UserRole,
): "default" | "secondary" | "outline" {
    switch (role) {
        case "admin":
            return "default";
        case "customer":
            return "secondary";
        case "user-guest":
            return "outline";
    }
}

export function formatDateTimeId(value: string | null): string {
    if (!value) {
        return "Belum tersedia";
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return "Belum tersedia";
    }

    return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(parsed);
}