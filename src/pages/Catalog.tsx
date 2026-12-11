import { useEffect, useState } from "react";
import { api } from "../api";
import type { Product, News } from "../types";
import { fmt } from "../types";
import { S } from "../styles";

type Props = { addToCart: (product: Product) => void; ordersOpen: boolean; banner: { banner_active: boolean; banner_text: string; banner_image: string | null } };
export default function Catalog({ addToCart, ordersOpen, banner }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const load = async () => {
    setLoading(true); setErr("");
    try { const items = await api.products(); setProducts(Array.isArray(items) ? items : []); }
    catch (e) { setErr(e instanceof Error ? e.message : "Не удалось загрузить каталог"); }
    finally { setLoading(false); }
  };
  useEffect(() => {
    void load();
    api.news().then(setNews).catch(() => setNews([]));
  }, []);
  const visible = products.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));
  return <div>
    <header className="store-heading"><div><span className="store-eyebrow">3D PRINT SHOP</span><h1 style={S.h1}>Найдите то, что нужно</h1><p className="store-subtitle">Готовые изделия и печать на заказ с доставкой.</p></div></header>
    {banner.banner_active && banner.banner_text && <div className="store-banner" style={banner.banner_image ? { backgroundImage: `linear-gradient(90deg,#12244be6,#12244b83),url(${banner.banner_image})` } : undefined}>{banner.banner_text}</div>}
    {!ordersOpen && <div className="store-notice">Магазин временно не принимает заказы.</div>}
    {news.length > 0 && <section className="store-news"><b>Новости магазина</b>{news.slice(0, 2).map(n => <p key={n.id}><strong>{n.title}</strong> · {n.body}</p>)}</section>}
    <div className="store-catalog-tools"><h2>Каталог</h2><input aria-label="Поиск товаров" placeholder="Поиск товаров" value={search} onChange={e => setSearch(e.target.value)} /></div>
    {err && <div className="store-error" role="alert">{err}<button type="button" onClick={() => void load()}>Повторить</button></div>}
    {loading ? <div style={S.grid}>{Array.from({ length: 6 }, (_, i) => <div className="store-skeleton-card" key={i}><div className="store-skeleton-image" /><div className="store-skeleton-line" /><div className="store-skeleton-line short" /><div className="store-skeleton-button" /></div>)}</div> : visible.length ? <div style={S.grid}>
      {visible.map(p => <article className="store-product" key={p.id}>
        <button className="store-product-image-button" type="button" onClick={() => setSelected(p)} aria-label={`Подробнее: ${p.title}`}><img src={p.image_url || "https://placehold.co/500x400/f0f3f9/718096?text=3D+Print"} alt={p.title} className="store-product-image" loading="lazy" /></button>
        <div className="store-product-info"><div className="store-product-title">{p.title}</div><div className="store-product-price">{fmt(p.price, p.currency)}</div><div className={`store-stock ${p.stock > 0 ? "in" : "out"}`}>{p.stock > 0 ? `В наличии · ${p.stock} шт.` : "Нет в наличии"}</div><button className="store-primary-button" type="button" disabled={!ordersOpen || p.stock < 1} onClick={() => addToCart(p)}>{p.stock > 0 ? "В корзину" : "Нет в наличии"}</button></div>
      </article>)}
    </div> : <div className="store-empty">По вашему запросу товаров нет.</div>}
    {selected && <ProductSheet product={selected} onClose={() => setSelected(null)} onAdd={() => { addToCart(selected); setSelected(null); }} />}
    <style>{`.store-heading{display:flex;justify-content:space-between;align-items:end;margin:10px 0 24px}.store-eyebrow{font-size:11px;font-weight:800;letter-spacing:1.4px;color:#3478f6}.store-subtitle{margin:7px 0 0;color:#758198;font-size:14px}.store-news,.store-notice{margin-bottom:18px;padding:15px 17px;border:1px solid #e6ebf4;border-radius:13px;background:#fff}.store-news p{margin:8px 0 0;color:#606d82;font-size:13px}.store-notice{background:#fff8e7;border-color:#f5dfac;color:#8b5b05}.store-banner{min-height:82px;display:flex;align-items:center;margin-bottom:18px;padding:18px 20px;border-radius:14px;background:#255dc4;color:#fff;background-size:cover;background-position:center;font-weight:750}.store-catalog-tools{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:23px 0 13px}.store-catalog-tools h2{margin:0;font-size:17px}.store-catalog-tools input{width:min(250px,50%);padding:10px 12px;border:1px solid #e0e6ef;border-radius:10px;background:#fff;font-size:13px}.store-product{overflow:hidden;background:#fff;border:1px solid #e9edf4;border-radius:16px;box-shadow:0 5px 18px #17203308}.store-product-image-button{display:block;width:100%;padding:0;border:0;background:#f4f6fa;cursor:pointer}.store-product-image{display:block;width:100%;height:160px;object-fit:cover}.store-product-info{padding:13px}.store-product-title{min-height:40px;font-size:14px;font-weight:700;line-height:1.4}.store-product-price{margin-top:8px;color:#2059ce;font-size:15px;font-weight:800}.store-stock{margin:5px 0 11px;font-size:11px}.store-stock.in{color:#16845b}.store-stock.out{color:#aab2c0}.store-primary-button{width:100%;border:0;border-radius:9px;padding:10px;background:#2867e8;color:#fff;font-weight:700;cursor:pointer}.store-primary-button:disabled{background:#c7d1e2;cursor:not-allowed}.store-empty,.store-error{padding:16px;background:#fff;border-radius:12px;color:#758198}.store-error{color:#9d2727}.store-error button{margin-left:10px}.store-skeleton-card{padding:10px;border:1px solid #e9edf4;border-radius:16px;background:#fff}.store-skeleton-image,.store-skeleton-line,.store-skeleton-button{animation:store-pulse 1.25s ease-in-out infinite;background:#edf0f5;border-radius:9px}.store-skeleton-image{height:160px;margin-bottom:14px}.store-skeleton-line{height:13px;margin:10px 3px}.store-skeleton-line.short{width:55%}.store-skeleton-button{height:37px;margin-top:14px}@keyframes store-pulse{50%{opacity:.45}}.store-sheet-overlay{position:fixed;inset:0;z-index:100;display:flex;align-items:flex-end;justify-content:center;padding:18px;background:#17203366}.store-sheet{width:min(520px,100%);max-height:90vh;overflow:auto;padding:23px;background:#fff;border-radius:22px 22px 16px 16px;box-shadow:0 22px 70px #17203335}.store-sheet img{width:100%;height:220px;object-fit:cover;border-radius:13px}.store-sheet-close{float:right;border:0;background:#f0f3f8;border-radius:50%;width:34px;height:34px;font-size:19px;cursor:pointer}.store-sheet-title{font-size:20px;margin:14px 0 6px}.store-sheet-copy{color:#758198;font-size:14px;line-height:1.5}.store-sheet-link{display:inline-block;margin:7px 0 15px;color:#2059ce}.store-sheet-price{font-size:20px;font-weight:800;color:#2059ce;margin:14px 0}.store-skeleton-card,.store-product{min-width:0}@media(max-width:540px){.store-product-image{height:126px}.store-product-info{padding:10px}.store-product-title{font-size:12px}.store-product-price{font-size:13px}.store-subtitle{font-size:12px}.store-catalog-tools input{width:47%}}`}</style>
  </div>;
}
function ProductSheet({ product, onClose, onAdd }: { product: Product; onClose: () => void; onAdd: () => void }) {
  return <div className="store-sheet-overlay" onClick={onClose}><section role="dialog" aria-modal="true" className="store-sheet" onClick={e => e.stopPropagation()}>
    <button type="button" className="store-sheet-close" aria-label="Закрыть" onClick={onClose}>×</button><img src={product.image_url || "https://placehold.co/500x400/f0f3f9/718096?text=3D+Print"} alt={product.title} /><h2 className="store-sheet-title">{product.title}</h2><p className="store-sheet-copy">{product.description || "Качественная 3D-печать. Напишите нам, если нужна помощь с выбором."}</p><div className="store-sheet-price">{fmt(product.price, product.currency)}</div>{product.creality_url && <a className="store-sheet-link" href={product.creality_url} target="_blank" rel="noreferrer">Посмотреть модель в Creality Cloud</a>}<button type="button" className="store-primary-button" disabled={product.stock < 1} onClick={onAdd}>{product.stock > 0 ? "Добавить в корзину" : "Нет в наличии"}</button>
  </section></div>;
}
