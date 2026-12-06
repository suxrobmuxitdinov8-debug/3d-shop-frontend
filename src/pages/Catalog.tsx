import { useEffect, useState } from "react";
import { api } from "../api";
import type { Product, News } from "../types";
import { fmt } from "../types";
import { S } from "../styles";
export default function Catalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    api.products().then(setProducts).catch(e => setErr(String(e.message || e)));
    api.news().then(setNews).catch(() => {});
  }, []);
  return (
    <div>
      {err && <div style={{...S.card, color: "red"}}>{err}</div>}
      {news.length > 0 && <div style={S.card}><div style={{fontWeight: 600, marginBottom: 6}}>📰 Новости</div>{news.slice(0,3).map(n => <div key={n.id} style={{fontSize: 14, marginBottom: 6}}><b>{n.title}</b> — {n.body}</div>)}</div>}
      <h1 style={S.h1}>Каталог</h1>
      <div style={S.grid}>
        {products.map(p => (
          <div key={p.id} style={S.card} onClick={()=>{setSelected(p); setOpen(true);}}>
            <img src={p.image_url || "https://via.placeholder.com/200"} style={S.img} />
            <div style={{...S.h2, marginTop: 8}}>{p.title}</div>
            <div style={S.price}>{fmt(p.price, p.currency)}</div>
            <div style={{fontSize: 12, color: p.stock > 0 ? "green" : "red", marginTop: 4}}>{p.stock > 0 ? `В наличии: ${p.stock}` : "Нет в наличии"}</div>
          </div>
        ))}
      </div>
      {open && selected && <ProductSheet product={selected} onClose={()=>setOpen(false)} onDone={()=>{setOpen(false);}} />}
    </div>
  );
}
function ProductSheet({ product, onClose, onDone }: { product: Product; onClose: () => void; onDone: () => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [comment, setComment] = useState("");
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  async function submit() {
    setBusy(true); setMsg("");
    try {
      await api.createOrder({ items: [{ product_id: product.id, quantity: qty }], contact_name: name, contact_phone: phone, address: address || null, comment: comment || null });
      setMsg("✅ Заказ отправлен! Админ свяжется с вами."); setTimeout(onDone, 1500);
    } catch (e:any) { setMsg("❌ " + (e.message || "ошибка")); }
    setBusy(false);
  }
  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.sheet} onClick={e => e.stopPropagation()}>
        <h2 style={S.h1}>{product.title}</h2>
        <p style={{fontSize: 14, color: "#666", marginTop: 0}}>{product.description}</p>
        <div style={{...S.price, marginBottom: 12}}>{fmt(product.price, product.currency)}</div>
        {product.creality_url && <a href={product.creality_url} target="_blank" style={{display:"block", marginBottom: 12, color: "#007aff"}}>🔗 Creality Cloud</a>}
        <div style={{display: "flex", gap: 8, alignItems: "center", marginBottom: 12}}>
          <button style={S.btnGray} onClick={()=>setQty(Math.max(1, qty-1))}>−</button>
          <div style={{minWidth: 40, textAlign: "center", fontWeight: 600}}>{qty}</div>
          <button style={S.btnGray} onClick={()=>setQty(qty+1)}>+</button>
          <div style={{marginLeft: "auto", ...S.price}}>{fmt(Number(product.price)*qty, product.currency)}</div>
        </div>
        <input style={S.input} placeholder="Ваше имя" value={name} onChange={e=>setName(e.target.value)} />
        <input style={S.input} placeholder="Телефон" value={phone} onChange={e=>setPhone(e.target.value)} />
        <input style={S.input} placeholder="Адрес (опционально)" value={address} onChange={e=>setAddress(e.target.value)} />
        <input style={S.input} placeholder="Комментарий" value={comment} onChange={e=>setComment(e.target.value)} />
        {msg && <div style={{marginBottom: 8, fontSize: 14}}>{msg}</div>}
        <button style={{...S.btn, opacity: (busy || product.stock === 0) ? 0.6 : 1}} disabled={busy || product.stock === 0} onClick={submit}>{busy ? "Отправка..." : (product.stock === 0 ? "Нет в наличии" : "Оформить заказ")}</button>
      </div>
    </div>
  );
}
