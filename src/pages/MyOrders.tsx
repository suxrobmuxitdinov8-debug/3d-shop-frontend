import { useEffect, useState } from "react";
import { api } from "../api";
import type { Order } from "../types";
import { fmt } from "../types";
import { S } from "../styles";
const ST: Record<string,string> = { new:"🆕 Новый", confirmed:"✅ Подтверждён", printing:"🖨 Печать", shipped:"🚚 Отправлен", done:"✔ Готов", cancelled:"❌ Отменён" };
export default function MyOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [err, setErr] = useState("");
  useEffect(() => { api.myOrders().then(setOrders).catch(e => setErr(String(e.message||e))); }, []);
  return (
    <div>
      <h1 style={S.h1}>Мои заказы</h1>
      {err && <div style={{...S.card, color: "red"}}>{err}</div>}
      {orders.length === 0 && !err && <div style={S.card}>Заказов пока нет</div>}
      {orders.map(o => (
        <div key={o.id} style={S.card}>
          <div style={{display: "flex", justifyContent: "space-between", marginBottom: 6}}>
            <b>Заказ #{o.id}</b>
            <span style={{fontSize: 13}}>{ST[o.status]}</span>
          </div>
          <div style={{fontSize: 13, color: "#666", marginBottom: 6}}>{new Date(o.created_at).toLocaleString("ru-RU")}</div>
          <div style={{fontSize: 14, marginBottom: 6}}>{o.items.map(i => `Товар #${i.product_id} × ${i.quantity}`).join(", ")}</div>
          <div style={S.price}>{fmt(o.total, o.currency)}</div>
        </div>
      ))}
    </div>
  );
}
