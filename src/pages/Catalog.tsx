import { useEffect, useState } from "react";
import { api } from "../api";
import type { Product, News } from "../types";
import { fmt } from "../types";
import { S } from "../styles";
import { tr, type Lang } from "../i18n";

type Props = { lang: Lang; addToCart: (product: Product) => void; ordersOpen: boolean; banner: { banner_active: boolean; banner_text: string; banner_image: string | null } };
export default function Catalog({ lang, addToCart, ordersOpen, banner }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const load = async () => {
    setLoading(true); setErr("");
    try { const items = await api.products(); setProducts(Array.isArray(items) ? items : []); }
    catch (e) { setErr(e instanceof Error ? e.message : tr(lang, "noProducts")); }
    finally { setLoading(false); }
  };
  const loadNews = async () => {
    setNewsLoading(true); setNewsError(false);
    try { const items = await api.news(); setNews(Array.isArray(items) ? items : []); }
    catch { setNewsError(true); }
    finally { setNewsLoading(false); }
  };
  useEffect(() => {
    void load();
    void loadNews();
  }, []);
  useEffect(() => {
    const refreshOnFocus = () => { void loadNews(); };
    window.addEventListener("focus", refreshOnFocus);
    return () => window.removeEventListener("focus", refreshOnFocus);
  }, []);
  const visible = products.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));
  return <div>
    <header className="store-heading"><div><span className="store-eyebrow">3D PRINT SHOP</span><h1 style={S.h1}>{tr(lang, "welcome")}</h1><p className="store-subtitle">{tr(lang, "shopIntro")}</p></div></header>
    <section className="store-discover"><div className="store-discover-copy"><span className="store-discover-kicker">3D PRINT · CREALITY CLOUD</span><h2>{tr(lang, "readyModelsTitle")}</h2><p>{tr(lang, "readyModelsBody")}</p></div><a className="store-discover-link" href="https://www.crealitycloud.com/ru" target="_blank" rel="noopener noreferrer">{tr(lang, "readyModelsCta")}</a></section>
    {banner.banner_active && (banner.banner_text?.trim() || banner.banner_image) && <div className="store-banner" role="note" style={banner.banner_image ? { backgroundImage: `linear-gradient(90deg,#12244be6,#12244b83),url(${banner.banner_image})` } : undefined}>{banner.banner_text?.trim()}</div>}
    {!ordersOpen && <div className="store-notice">{tr(lang, "shopClosed")}</div>}
    {(news.length > 0 || newsLoading || newsError) && <section className="store-news"><b>{tr(lang, "news")}</b>{newsLoading && news.length === 0 && <p>{tr(lang, "newsLoading")}</p>}{newsError && <p role="alert">{tr(lang, "newsLoadError")} <button type="button" onClick={() => void loadNews()}>{tr(lang, "retryNews")}</button></p>}{news.slice(0, 2).map(n => <p key={n.id}><strong>{n.title}</strong> · {n.body}</p>)}</section>}
    <div className="store-catalog-tools"><h2>{tr(lang, "catalog")}</h2><input aria-label={tr(lang, "search")} placeholder={tr(lang, "search")} value={search} onChange={e => setSearch(e.target.value)} /></div>
    {err && <div className="store-error" role="alert">{err}<button type="button" onClick={() => void load()}>{tr(lang, "retry")}</button></div>}
    {loading ? <div style={S.grid}>{Array.from({ length: 6 }, (_, i) => <div className="store-skeleton-card" key={i}><div className="store-skeleton-image" /><div className="store-skeleton-line" /><div className="store-skeleton-line short" /><div className="store-skeleton-button" /></div>)}</div> : visible.length ? <div style={S.grid}>
      {visible.map(p => <article className="store-product" key={p.id}>
        <button className="store-product-image-button" type="button" onClick={() => setSelected(p)} aria-label={`Подробнее: ${p.title}`}><img src={p.image_url || "https://placehold.co/500x400/f0f3f9/718096?text=3D+Print"} alt={p.title} className="store-product-image" loading="lazy" /></button>
        <div className="store-product-info"><div className="store-product-title">{p.title}</div><div className="store-product-price">{fmt(p.price, p.currency)}</div><div className={`store-stock ${p.stock > 0 ? "in" : "out"}`}>{p.stock > 0 ? `${tr(lang, "inStock")} · ${p.stock} ${tr(lang, "pieces")}` : tr(lang, "soldOut")}</div><button className="store-primary-button" type="button" disabled={!ordersOpen || p.stock < 1} onClick={() => addToCart(p)}>{p.stock > 0 ? tr(lang, "addCart") : tr(lang, "soldOut")}</button></div>
      </article>)}
    </div> : <div className="store-empty">{tr(lang, "noProducts")}</div>}
    {selected && <ProductSheet lang={lang} product={selected} onClose={() => setSelected(null)} onAdd={() => { addToCart(selected); setSelected(null); }} />}
    <style>{`.store-heading{position:relative;overflow:hidden;display:flex;justify-content:space-between;align-items:end;min-height:156px;margin:5px 0 22px;padding:25px 27px;border:1px solid #e4e5ff;border-radius:24px;background:radial-gradient(circle at 88% 12%,#ffc2df 0,transparent 28%),radial-gradient(circle at 72% 100%,#b9d7ff 0,transparent 34%),linear-gradient(120deg,#f3f4ff,#fff5fb 55%,#fff7ec);box-shadow:0 14px 35px #6772df14}.store-heading:after{content:'✦';position:absolute;right:8%;top:12%;font-size:46px;color:#fff;text-shadow:0 5px 18px #816aff55}.store-heading h1{margin-top:10px!important;font-size:clamp(24px,4vw,34px)!important}.store-eyebrow{font-size:11px;font-weight:850;letter-spacing:1.5px;color:#6454e8}.store-subtitle{margin:8px 0 0;color:#68738d;font-size:14px}.store-discover{display:flex;align-items:center;justify-content:space-between;gap:20px;margin:0 0 18px;padding:20px 22px;border:1px solid #dce5ff;border-radius:19px;background:radial-gradient(circle at 10% 0,#dce8ff 0,transparent 45%),linear-gradient(115deg,#fff,#f8f6ff 65%,#fff5fb);box-shadow:0 12px 30px #536dff12}.store-discover-kicker{font-size:10px;font-weight:850;letter-spacing:1.2px;color:#6657db}.store-discover h2{margin:6px 0;font-size:18px;color:#18243c}.store-discover p{max-width:640px;margin:0;color:#64718a;font-size:13px;line-height:1.5}.store-discover-link{flex:none;display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:12px 17px;border-radius:13px;background:linear-gradient(110deg,#376fff,#7a4df0 70%,#db53a8);color:#fff;text-decoration:none;font-size:13px;font-weight:800;box-shadow:0 8px 20px #6558e63b}.store-discover-link:hover{filter:brightness(1.06);transform:translateY(-1px)}.store-news,.store-notice{margin-bottom:18px;padding:16px 18px;border:1px solid #e6e8ff;border-radius:16px;background:linear-gradient(120deg,#fff,#f7f6ff);box-shadow:0 8px 22px #706de90c}.store-news b{color:#5045c9}.store-news p{margin:8px 0 0;color:#606d82;font-size:13px}.store-news button{margin-left:8px;padding:6px 9px;border:1px solid #dce2fb;border-radius:8px;background:#fff;color:#554bd1;font-weight:700;cursor:pointer}.store-notice{background:linear-gradient(100deg,#fff7dc,#fff0e2);border-color:#ffe2a5;color:#8b5b05}.store-banner{min-height:88px;display:flex;align-items:center;margin-bottom:18px;padding:20px 22px;border-radius:18px;background:linear-gradient(110deg,#596bff,#a04dff 65%,#ff6fa9);color:#fff;background-size:cover;background-position:center;font-weight:800;box-shadow:0 12px 28px #8055ed30}.store-catalog-tools{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:24px 0 14px}.store-catalog-tools h2{margin:0;font-size:19px}.store-catalog-tools input{width:min(270px,52%);padding:12px 14px;border:1px solid #e0e3f7;border-radius:12px;background:#fff;font-size:13px;box-shadow:0 5px 16px #5267cf0b}.store-product{overflow:hidden;background:#fff;border:1px solid #e6e9ff;border-radius:19px;box-shadow:0 9px 25px #5267cf12;transition:transform .18s,box-shadow .18s}.store-product:hover{transform:translateY(-3px);box-shadow:0 15px 30px #5267cf20}.store-product-image-button{display:block;width:100%;padding:0;border:0;background:linear-gradient(135deg,#edf2ff,#fff0f8);cursor:pointer}.store-product-image{display:block;width:100%;height:165px;object-fit:cover}.store-product-info{padding:14px}.store-product-title{min-height:40px;font-size:14px;font-weight:750;line-height:1.4}.store-product-price{margin-top:8px;color:#624fe0;font-size:16px;font-weight:850}.store-stock{margin:6px 0 12px;font-size:11px;font-weight:650}.store-stock.in{color:#0d9665}.store-stock.out{color:#9aa3b2}.store-primary-button{width:100%;min-height:52px;border:0;border-radius:14px;padding:14px 18px;background:linear-gradient(105deg,#4b79ff,#8050ff 58%,#e755ae);color:#fff;font-size:15px;font-weight:800;letter-spacing:.1px;cursor:pointer;box-shadow:0 8px 19px #6d58e83b}.store-primary-button:disabled{background:linear-gradient(105deg,#8c9bea,#a28ce0 58%,#d390b6);color:#fff;opacity:.82;box-shadow:none;cursor:not-allowed}.store-empty,.store-error{padding:18px;background:#fff;border-radius:15px;color:#758198}.store-error{color:#9d2727}.store-error button{margin-left:10px}.store-skeleton-card{padding:10px;border:1px solid #e9eaff;border-radius:18px;background:#fff}.store-skeleton-image,.store-skeleton-line,.store-skeleton-button{animation:store-pulse 1.25s ease-in-out infinite;background:linear-gradient(100deg,#edf0ff,#fff1f7,#edf0ff);background-size:200% 100%;border-radius:11px}.store-skeleton-image{height:165px;margin-bottom:14px}.store-skeleton-line{height:13px;margin:10px 3px}.store-skeleton-line.short{width:55%}.store-skeleton-button{height:50px;margin-top:14px}@keyframes store-pulse{50%{opacity:.55}}.store-sheet-overlay{position:fixed;inset:0;z-index:100;display:flex;align-items:flex-end;justify-content:center;padding:18px;background:#31225766;backdrop-filter:blur(5px)}.store-sheet{width:min(520px,100%);max-height:90vh;overflow:auto;padding:23px;background:linear-gradient(145deg,#fff,#faf9ff);border:1px solid #fff;border-radius:24px 24px 18px 18px;box-shadow:0 22px 70px #3e32824d}.store-sheet img{width:100%;height:220px;object-fit:cover;border-radius:16px}.store-sheet-close{float:right;border:0;background:#f0efff;color:#6251d9;border-radius:50%;width:38px;height:38px;font-size:21px;cursor:pointer}.store-sheet-title{font-size:20px;margin:14px 0 6px}.store-sheet-copy{color:#758198;font-size:14px;line-height:1.5}.store-sheet-link{display:inline-block;margin:7px 0 15px;color:#6251d9}.store-sheet-price{font-size:21px;font-weight:850;color:#624fe0;margin:14px 0}.store-skeleton-card,.store-product{min-width:0}@media(max-width:650px){.store-discover{align-items:stretch;flex-direction:column;padding:17px}.store-discover-link{width:100%;box-sizing:border-box}.store-heading{min-height:138px;padding:20px 19px;border-radius:21px}.store-heading:after{right:7%;top:17%;font-size:38px}.store-product-image{height:126px}.store-product-info{padding:11px}.store-product-title{font-size:12px}.store-product-price{font-size:14px}.store-subtitle{font-size:12px}.store-catalog-tools input{width:48%}}`}</style>
  </div>;
}
function ProductSheet({ lang, product, onClose, onAdd }: { lang: Lang; product: Product; onClose: () => void; onAdd: () => void }) {
  return <div className="store-sheet-overlay" onClick={onClose}><section role="dialog" aria-modal="true" className="store-sheet" onClick={e => e.stopPropagation()}>
    <button type="button" className="store-sheet-close" aria-label={tr(lang, "close")} onClick={onClose}>×</button><img src={product.image_url || "https://placehold.co/500x400/f0f3f9/718096?text=3D+Print"} alt={product.title} /><h2 className="store-sheet-title">{product.title}</h2><p className="store-sheet-copy">{product.description || tr(lang, "productHelp")}</p><div className="store-sheet-price">{fmt(product.price, product.currency)}</div>{product.creality_url && <a className="store-sheet-link" href={product.creality_url} target="_blank" rel="noreferrer">{tr(lang, "modelLink")}</a>}<button type="button" className="store-primary-button" disabled={product.stock < 1} onClick={onAdd}>{product.stock > 0 ? tr(lang, "add") : tr(lang, "soldOut")}</button>
  </section></div>;
}
