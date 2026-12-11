import { useState } from "react";
import { api } from "../api";
import type { Product } from "../types";
import { fmt } from "../types";
import { S } from "../styles";
import { tr, type Lang } from "../i18n";

type Line = { product: Product; quantity: number };
type Props = { lang: Lang; items: Line[]; setItems: (items: Line[]) => void; ordersOpen: boolean };
export default function Cart({ lang, items, setItems, ordersOpen }: Props) {
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [address, setAddress] = useState(""); const [comment, setComment] = useState(""); const [promo, setPromo] = useState(""); const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  const total = items.reduce((sum, line) => sum + Number(line.product.price) * line.quantity, 0);
  const changeQty = (id: number, delta: number) => setItems(items.map(line => line.product.id === id ? { ...line, quantity: Math.max(1, Math.min(line.product.stock, line.quantity + delta)) } : line));
  const remove = (id: number) => setItems(items.filter(line => line.product.id !== id));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); if (busy || !items.length) return;
    setBusy(true); setMessage("");
    try {
      const result = await api.createOrder({ items: items.map(line => ({ product_id: line.product.id, quantity: line.quantity })), promo_code: promo.trim() || null, contact_name: name.trim(), contact_phone: phone.trim(), address: address.trim() || null, comment: comment.trim() || null });
      setMessage(`${tr(lang, "order")} #${result.id} ${tr(lang, "orderAccepted")}`); setItems([]); setPromo("");
    } catch (e) { setMessage(e instanceof Error ? e.message : tr(lang, "supportFailed")); }
    finally { setBusy(false); }
  };
  return <div><span className="store-eyebrow">{tr(lang, "yourChoice")}</span><h1 style={S.h1}>{tr(lang, "cart")}</h1>
    {message && <div className="cart-message" role="status">{message}</div>}
    {!items.length ? <div className="cart-empty">{tr(lang, "cartEmpty")}</div> : <div className="cart-layout">
      <section className="cart-lines">{items.map(({ product, quantity }) => <article className="cart-line" key={product.id}><img src={product.image_url || "https://placehold.co/120x100/f0f3f9/718096?text=3D"} alt="" /><div className="cart-line-info"><b>{product.title}</b><span>{fmt(product.price, product.currency)} / {tr(lang, "pieces")}</span><div className="cart-quantity"><button type="button" onClick={() => changeQty(product.id, -1)} aria-label={tr(lang, "decrease")}>−</button><span>{quantity}</span><button type="button" disabled={quantity >= product.stock} onClick={() => changeQty(product.id, 1)} aria-label={tr(lang, "increase")}>+</button></div></div><strong>{fmt(Number(product.price) * quantity, product.currency)}</strong><button className="cart-remove" type="button" onClick={() => remove(product.id)} aria-label={tr(lang, "remove")}>×</button></article>)}</section>
      <form className="cart-checkout" onSubmit={submit}><h2>{tr(lang, "checkout")}</h2><div className="cart-total"><span>{tr(lang, "total")}</span><b>{fmt(total, items[0]?.product.currency || "UZS")}</b></div><input required style={S.input} placeholder={tr(lang, "yourName")} value={name} onChange={e => setName(e.target.value)} /><input required style={S.input} placeholder={tr(lang, "phone")} value={phone} onChange={e => setPhone(e.target.value)} /><input style={S.input} placeholder={tr(lang, "address")} value={address} onChange={e => setAddress(e.target.value)} /><input style={S.input} placeholder={tr(lang, "promo")} value={promo} onChange={e => setPromo(e.target.value)} /><textarea style={{ ...S.input, minHeight: 74, resize: "vertical" }} placeholder={tr(lang, "comment")} value={comment} onChange={e => setComment(e.target.value)} /><button className="store-primary-button" type="submit" disabled={busy || !ordersOpen}>{busy ? tr(lang, "sending") : ordersOpen ? tr(lang, "sendOrder") : tr(lang, "closedOrders")}</button></form>
    </div>}
    <style>{`.cart-layout{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(260px,.8fr);gap:16px;align-items:start}.cart-lines,.cart-checkout{padding:16px;background:#fff;border:1px solid #e8ecf3;border-radius:15px}.cart-line{display:grid;grid-template-columns:70px minmax(0,1fr) auto 26px;gap:12px;align-items:center;padding:13px 0;border-bottom:1px solid #eef1f5}.cart-line:first-child{padding-top:0}.cart-line:last-child{border-bottom:0;padding-bottom:0}.cart-line img{width:70px;height:64px;object-fit:cover;border-radius:9px;background:#f1f3f7}.cart-line-info{display:grid;gap:5px;font-size:13px}.cart-line-info span{color:#758198;font-size:12px}.cart-line>strong{white-space:nowrap;font-size:13px}.cart-quantity{display:flex;align-items:center;gap:10px}.cart-quantity button,.cart-remove{border:1px solid #e3e8f0;background:#fff;border-radius:7px;width:28px;height:28px;cursor:pointer}.cart-remove{color:#bd3b3b;border-color:#f1d3d3;font-size:19px}.cart-checkout h2{margin:0 0 14px;font-size:17px}.cart-checkout .cart-total{display:flex;justify-content:space-between;padding:0 0 13px;margin-bottom:12px;border-bottom:1px solid #edf0f5}.cart-checkout>input,.cart-checkout>textarea{margin-bottom:8px}.cart-empty,.cart-message{padding:18px;border:1px solid #e8ecf3;border-radius:13px;background:#fff;color:#758198}.cart-message{margin-bottom:14px;color:#146c43;background:#e8f7ef;border-color:#c3ebd2}@media(max-width:680px){.cart-layout{grid-template-columns:1fr}.cart-line{grid-template-columns:54px minmax(0,1fr) auto 24px;gap:8px}.cart-line img{width:54px;height:54px}.cart-line>strong{font-size:11px}}`}</style>
  </div>;
}
