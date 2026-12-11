export type Currency = "UZS" | "USD";
export type OrderStatus = "new"|"confirmed"|"printing"|"shipped"|"done"|"cancelled";
export interface Product { id: number; title: string; description: string; price: string; currency: Currency; image_url: string|null; creality_url: string|null; is_active: boolean; stock: number; }
export interface OrderItem { product_id: number | null; quantity: number; price: string; currency: Currency; }
export interface Order { id: number; status: OrderStatus; total: string; currency: Currency; contact_name: string; contact_phone: string; address: string|null; comment: string|null; created_at: string; items: OrderItem[]; promo_code?: string | null; custom_url?: string | null; custom_weight?: number | null; custom_color?: string | null; }
export interface News { id: number; title: string; body: string; is_published: boolean; created_at: string; }
export const fmt = (p: string|number, c: string) => c === "UZS" ? `${Number(p).toLocaleString("ru-RU")} сум` : `$${Number(p).toFixed(2)}`;
