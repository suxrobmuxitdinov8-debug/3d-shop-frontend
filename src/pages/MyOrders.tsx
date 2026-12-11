import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import type { Order } from "../types";
import { fmt } from "../types";
import { S } from "../styles";
const ST: Record<string,string> = { new:"Новый", confirmed:"Подтверждён", printing:"Печатается", shipped:"Готов к отправке", done:"Завершён", cancelled:"Отменён" };
export default function MyOrders() {
  const [orders, setOrders] = useState<Order[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(""); const [busyId, setBusyId] = useState<number | null>(null);
  const load = useCallback(async () => { setLoading(true); setError(""); try { setOrders(await api.myOrders()); } catch (e) { setError(e instanceof Error ? e.message : "Не удалось загрузить заказы"); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  const cancel = async (orderId: number) => { if (busyId !== null) return; setBusyId(orderId); try { await api.cancelOrder(orderId); await load(); } catch (e) { setError(e instanceof Error ? e.message : "Не удалось отменить заказ"); } finally { setBusyId(null); } };
  return <div><div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}><h1 style={S.h1}>Мои заказы</h1><button type="button" onClick={() => void load()} disabled={loading}>{loading ? "Загрузка..." : "Обновить"}</button></div>
    {error && <div role="alert" style={{ ...S.card, color: "#9d2727" }}>{error} <button type="button" onClick={() => void load()}>Повторить</button></div>}
    {loading && <div className="orders-skeleton">{[1,2,3].map(i => <div key={i} className="order-skeleton-card" />)}<style>{`.order-skeleton-card{height:118px;margin-bottom:12px;border-radius:14px;background:linear-gradient(90deg,#eceff4,#f8f9fb,#eceff4);background-size:200% 100%;animation:order-pulse 1.2s infinite}@keyframes order-pulse{to{background-position:-200% 0}}`}</style></div>}
    {!loading && !orders.length && !error && <div style={S.card}>Заказов пока нет.</div>}
    {!loading && orders.map(order => { const created = new Date(order.created_at).getTime(); const canCancel = order.status === "new" && Date.now() - created <= 3 * 60 * 60 * 1000; return <article key={order.id} style={S.card}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 8 }}><b>Заказ #{order.id}</b><span className={`order-status ${order.status}`}>{ST[order.status] || order.status}</span></div>
      <div style={{ fontSize: 12, color: "#758198", marginBottom: 8 }}>{new Date(order.created_at).toLocaleString("ru-RU")}</div>
      <div style={{ fontSize: 13, color: "#596579", marginBottom: 8 }}>{order.items.map(item => `Товар #${item.product_id ?? "удалён"} × ${item.quantity}`).join(", ") || "Индивидуальная печать"}</div>
      {order.custom_url && <a href={order.custom_url} target="_blank" rel="noreferrer" style={{ display: "block", marginBottom: 8 }}>Ссылка на модель</a>}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}><strong style={S.price}>{fmt(order.total, order.currency)}</strong>{canCancel && <button type="button" disabled={busyId !== null} onClick={() => void cancel(order.id)} style={{ border: "1px solid #f1d3d3", borderRadius: 8, padding: "8px 11px", background: "#fff", color: "#b33a3a", fontWeight: 650 }}>{busyId === order.id ? "Отменяем..." : "Отменить"}</button>}</div>
    </article>; })}
    <style>{`.order-status{padding:5px 8px;border-radius:20px;background:#eef2f8;color:#596579;font-size:11px;font-weight:700}.order-status.new{background:#fff4dc;color:#9b6b10}.order-status.printing{background:#eaf1ff;color:#2059ce}.order-status.done{background:#e8f7ef;color:#146c43}.order-status.cancelled{background:#fff0f0;color:#9d2727}`}</style>
  </div>;
}
