import type { SelectOption } from "./catalog";

export type DeliveryMethod = "pickup" | "courier";

export type OrderStatus =
    | "menunggu_pembayaran"
    | "menunggu_verifikasi"
    | "diproses"
    | "dikirim_siap_diambil"
    | "selesai"
    | "dibatalkan";

export type PaymentMethod = "transfer_bank" | "qris" | "cod";

export const DELIVERY_METHOD_VALUES: readonly DeliveryMethod[] = [
    "pickup",
    "courier",
];

export const ORDER_STATUS_VALUES: readonly OrderStatus[] = [
    "menunggu_pembayaran",
    "menunggu_verifikasi",
    "diproses",
    "dikirim_siap_diambil",
    "selesai",
    "dibatalkan",
];

export const PAYMENT_METHOD_VALUES: readonly PaymentMethod[] = [
    "transfer_bank",
    "qris",
    "cod",
];

export const ORDER_STATUS_TRANSITIONS: Record<
    OrderStatus,
    readonly OrderStatus[]
> = {
    menunggu_pembayaran: ["menunggu_verifikasi", "diproses", "dibatalkan"],
    menunggu_verifikasi: ["diproses", "menunggu_pembayaran", "dibatalkan"],
    diproses: ["dikirim_siap_diambil", "dibatalkan"],
    dikirim_siap_diambil: ["selesai", "dibatalkan"],
    selesai: [],
    dibatalkan: [],
};

export const PAYMENT_DELIVERY_COMPATIBILITY: Record<
    PaymentMethod,
    readonly DeliveryMethod[]
> = {
    transfer_bank: ["pickup", "courier"],
    qris: ["pickup", "courier"],
    cod: ["pickup"],
};

export function getDeliveryMethodLabel(method: DeliveryMethod): string {
    switch (method) {
        case "pickup":
            return "Ambil di Tempat";
        case "courier":
            return "Diantar Kurir";
    }
}

export function getOrderStatusLabel(
    status: OrderStatus,
    deliveryMethod?: DeliveryMethod | null,
): string {
    switch (status) {
        case "menunggu_pembayaran":
            return "Menunggu Pembayaran";
        case "menunggu_verifikasi":
            return "Menunggu Verifikasi";
        case "diproses":
            return "Diproses";
        case "dikirim_siap_diambil":
            if (deliveryMethod === "courier") {
                return "Dikirim";
            }
            if (deliveryMethod === "pickup") {
                return "Siap Diambil";
            }
            return "Dikirim / Siap Diambil";
        case "selesai":
            return "Selesai";
        case "dibatalkan":
            return "Dibatalkan";
    }
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
    switch (method) {
        case "transfer_bank":
            return "Transfer Bank";
        case "qris":
            return "QRIS";
        case "cod":
            return "COD (Bayar di Tempat)";
    }
}

export function getAllowedNextOrderStatuses(
    status: OrderStatus,
): readonly OrderStatus[] {
    return ORDER_STATUS_TRANSITIONS[status];
}

export function canTransitionOrderStatus(
    from: OrderStatus,
    to: OrderStatus,
): boolean {
    return ORDER_STATUS_TRANSITIONS[from].includes(to);
}

export function isOrderStatusFinal(status: OrderStatus): boolean {
    return ORDER_STATUS_TRANSITIONS[status].length === 0;
}

export function isPaymentMethodAllowedForDelivery(
    payment: PaymentMethod,
    delivery: DeliveryMethod,
): boolean {
    return PAYMENT_DELIVERY_COMPATIBILITY[payment].includes(delivery);
}

export function getAllowedPaymentMethods(
    delivery: DeliveryMethod,
): PaymentMethod[] {
    return PAYMENT_METHOD_VALUES.filter((payment) =>
        isPaymentMethodAllowedForDelivery(payment, delivery),
    );
}

export function getDeliveryMethodOptions(): SelectOption<DeliveryMethod>[] {
    return DELIVERY_METHOD_VALUES.map((value) => ({
        value,
        label: getDeliveryMethodLabel(value),
    }));
}

export function getPaymentMethodOptions(
    delivery?: DeliveryMethod,
): SelectOption<PaymentMethod>[] {
    const methods = delivery
        ? getAllowedPaymentMethods(delivery)
        : PAYMENT_METHOD_VALUES;

    return methods.map((value) => ({
        value,
        label: getPaymentMethodLabel(value),
    }));
}

export function getOrderStatusOptions(
    deliveryMethod?: DeliveryMethod | null,
): SelectOption<OrderStatus>[] {
    return ORDER_STATUS_VALUES.map((value) => ({
        value,
        label: getOrderStatusLabel(value, deliveryMethod),
    }));
}

export function getOrderStatusBadgeProps(status: OrderStatus): {
    variant: "default" | "secondary" | "destructive" | "outline";
    className?: string;
} {
    switch (status) {
        case "menunggu_pembayaran":
            return {
                variant: "outline",
                className:
                    "border-amber-500/50 text-amber-800 dark:border-amber-400/40 dark:text-amber-300",
            };
        case "menunggu_verifikasi":
            return {
                variant: "secondary",
                className:
                    "bg-amber-500/20 text-amber-800 dark:bg-amber-500/25 dark:text-amber-300",
            };
        case "diproses":
            return {
                variant: "secondary",
                className:
                    "bg-sky-500/20 text-sky-800 dark:bg-sky-500/25 dark:text-sky-300",
            };
        case "dikirim_siap_diambil":
            return {
                variant: "secondary",
                className:
                    "bg-indigo-500/20 text-indigo-800 dark:bg-indigo-500/25 dark:text-indigo-300",
            };
        case "selesai":
            return {
                variant: "default",
                className:
                    "bg-emerald-600 text-white hover:bg-emerald-600/90 dark:bg-emerald-700",
            };
        case "dibatalkan":
            return {
                variant: "destructive",
            };
    }
}

export function getPaymentMethodBadgeVariant(
    method: PaymentMethod,
): "default" | "secondary" | "outline" {
    switch (method) {
        case "transfer_bank":
            return "default";
        case "qris":
            return "secondary";
        case "cod":
            return "outline";
    }
}

export function getDeliveryMethodBadgeVariant(
    method: DeliveryMethod,
): "default" | "secondary" {
    return method === "courier" ? "default" : "secondary";
}