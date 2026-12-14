import type { Product, Order, News } from "./types";
const API = import.meta.env.VITE_API_BASE;
const tg = (window as any).Telegram?.WebApp;
const initData = (): string => tg?.initData || localStorage.getItem("devInit") || "";
async function req<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  // Render may need extra time to wake its free instance after it has been idle.
  const timer = window.setTimeout(() => controller.abort(), 60000);
  try {
    const r = await fetch(`${API}${path}`, { ...opts, signal: controller.signal, headers: { "Content-Type": "application/json", "X-Telegram-Init-Data": initData(), ...(opts.headers || {}) } });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body?.detail || `Ошибка сервера (${r.status})`);
    return body as T;
  } catch (error) {
    if (controller.signal.aborted) throw new Error("Сервер долго не отвечает. Попробуйте ещё раз через минуту.");
    if (error instanceof Error) throw error;
    throw new Error("Не удалось подключиться к серверу.");
  } finally {
    window.clearTimeout(timer);
  }
}
export const api = {
  registerVisitor: () => req<{ ok: boolean; telegram_id: number }>("/api/users/me", { method: "POST" }),
  products: () => req<Product[]>("/api/products"),
  product: (id: number) => req<Product>(`/api/products/${id}`),
  news: () => req<News[]>("/api/products/meta/news"),
  reviews: () => req<Array<{id:number;product:string;customer:string;rating:number;text:string;admin_reply:string|null;created_at:string|null}>>("/api/products/meta/reviews"),
  status: () => req<{ orders_open: boolean; cost_per_gram: number; banner_text: string; banner_image: string | null; banner_active: boolean; available_colors: string | null }>("/api/products/meta/status"),
  myOrders: () => req<Order[]>("/api/orders/my"),
  myReviews: () => req<Array<{order_id:number;rating:number;text:string;admin_reply:string|null}>>("/api/orders/reviews/my"),
  reviewOrder: (id:number, rating:number, text:string) => req<{ok:boolean}>(`/api/orders/${id}/review`, {method:"POST",body:JSON.stringify({rating,text})}),
  createOrder: (body: unknown) => req<Order>("/api/orders", { method: "POST", body: JSON.stringify(body) }),
  cancelOrder: (id: number) => req<{ ok: boolean }>(`/api/orders/${id}/cancel`, { method: "PUT" }),
  support: (message: string, orderId?: number) => req<{ ok: boolean }>("/api/support", { method: "POST", body: JSON.stringify({ message, order_id: orderId ?? null }) }),
};
