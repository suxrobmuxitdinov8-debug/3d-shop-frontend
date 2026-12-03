import type { Product, Order, News } from "./types";
const API = import.meta.env.VITE_API_BASE;
const tg = (window as any).Telegram?.WebApp;
const initData = (): string => tg?.initData || localStorage.getItem("devInit") || "";
async function req<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const r = await fetch(`${API}${path}`, { ...opts, headers: { "Content-Type": "application/json", "X-Telegram-Init-Data": initData(), ...(opts.headers || {}) } });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}
export const api = {
  products: () => req<Product[]>("/api/products"),
  product: (id: number) => req<Product>(`/api/products/${id}`),
  news: () => req<News[]>("/api/products/meta/news"),
  status: () => req<{orders_open: boolean}>("/api/products/meta/status"),
  myOrders: () => req<Order[]>("/api/orders/my"),
  createOrder: (b: any) => req<Order>("/api/orders", { method: "POST", body: JSON.stringify(b) }),
};
