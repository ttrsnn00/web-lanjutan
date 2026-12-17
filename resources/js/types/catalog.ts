export {
    formatDateTimeId,
    type PaginatedResponse,
    type PaginationLink,
    type SharedPageProps,
} from "./user";

export type ProductType = "bibit" | "tanaman_jadi";
export type StockStatus = "tersedia" | "stok_menipis" | "habis";

export interface SelectOption<T extends string = string> {
    value: T;
    label: string;
}

export interface CategoryOption {
    id: number;
    name: string;
}

export interface CategoryListItem {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    products_count: number;
    created_at: string | null;
    s_url: string;
    e_url: string;
    d_url: string;
}

export interface CategoryDetail {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    products_count: number;
    created_at: string | null;
    updated_at: string | null;
}

export interface CategoryEditData {
    id: number;
    name: string;
    slug: string;
    description: string | null;
}

export interface CategoryFormData {
    name: string;
    description: string;
}

export interface CategoryFilters {
    search: string;
}

export interface CategoryRecentProduct {
    id: number;
    name: string;
    product_type: ProductType;
    product_type_label: string;
    price: number;
    stock: number;
    stock_status: StockStatus;
    stock_status_label: string;
    is_active: boolean;
    s_url: string;
}

export interface ProductListItem {
    id: number;
    category_id: number;
    category_name: string;
    name: string;
    product_type: ProductType;
    product_type_label: string;
    plant_size: string | null;
    price: number;
    stock: number;
    low_stock_threshold: number;
    stock_status: StockStatus;
    stock_status_label: string;
    image_url: string | null;
    is_active: boolean;
    created_at: string | null;
    s_url: string;
    e_url: string;
    d_url: string;
}

export interface ProductDetail {
    id: number;
    category_id: number;
    category_name: string;
    category_url: string;
    name: string;
    product_type: ProductType;
    product_type_label: string;
    plant_size: string | null;
    growing_medium: string | null;
    care_guide: string | null;
    price: number;
    stock: number;
    low_stock_threshold: number;
    stock_status: StockStatus;
    stock_status_label: string;
    description: string | null;
    image_url: string | null;
    is_active: boolean;
    created_at: string | null;
    updated_at: string | null;
}

export interface ProductEditData {
    id: number;
    category_id: number;
    name: string;
    product_type: ProductType;
    plant_size: string | null;
    growing_medium: string | null;
    care_guide: string | null;
    price: number;
    stock: number;
    low_stock_threshold: number;
    description: string | null;
    image_url: string | null;
    is_active: boolean;
}

export interface ProductCreateFormData {
    category_id: string;
    name: string;
    product_type: ProductType | "";
    plant_size: string;
    growing_medium: string;
    care_guide: string;
    price: string;
    stock: string;
    low_stock_threshold: string;
    description: string;
    image: File | null;
    is_active: boolean;
}

export interface ProductEditFormData extends ProductCreateFormData {
    remove_image: boolean;
}

export interface ProductFilters {
    search: string;
    category_id: string;
    product_type: ProductType | "all";
    stock_status: StockStatus | "all";
    is_active: "all" | "1" | "0";
}

export function getProductTypeBadgeVariant(
    type: ProductType,
): "default" | "secondary" {
    return type === "tanaman_jadi" ? "default" : "secondary";
}

export function getStockStatusBadgeProps(status: StockStatus): {
    variant: "default" | "secondary" | "destructive";
    className?: string;
} {
    switch (status) {
        case "tersedia":
            return {
                variant: "default",
                className:
                    "bg-emerald-600 text-white hover:bg-emerald-600/90 dark:bg-emerald-700",
            };
        case "stok_menipis":
            return {
                variant: "secondary",
                className:
                    "bg-amber-500/20 text-amber-800 dark:bg-amber-500/25 dark:text-amber-300",
            };
        case "habis":
            return {
                variant: "destructive",
            };
    }
}

export function formatRupiah(amount: number): string {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(amount);
}