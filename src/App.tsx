import { useCallback, useEffect, useState } from "react";
import Catalog from "./pages/Catalog";
import Cart from "./pages/Cart";
import CustomPrint from "./pages/CustomPrint";
import MyOrders from "./pages/MyOrders";
import Profile from "./pages/Profile";
import Support from "./pages/Support";
import Tutorial from "./components/Tutorial";
import { api } from "./api";
import type { Product } from "./types";
import { S } from "./styles";
import { tr, type Lang } from "./i18n";
const tg = (window as any).Telegram?.WebApp;
type Tab = "catalog" | "cart" | "custom" | "orders" | "profile" | "support";
type Line = { product: Product; quantity: number };
const tabs: Array<{ id: Tab; label: "catalog" | "cart" | "custom" | "orders" | "profile" }> = [{ id: "catalog", label: "catalog" }, { id: "cart", label: "cart" }, { id: "custom", label: "custom" }, { id: "orders", label: "orders" }, { id: "profile", label: "profile" }];
export default function App() {
  const [lang, setLang] = useState<Lang>(() => localStorage.getItem("3d-shop-language") === "uz" ? "uz" : "ru");
  const [tab, setTab] = useState<Tab>("catalog");
  const [tutorialOpen, setTutorialOpen] = useState(() => localStorage.getItem("3d-shop-tutorial-complete") !== "1");
  const [cart, setCart] = useState<Line[]>([]);
  const [supportDraft, setSupportDraft] = useState("");
  const [shopStatus, setShopStatus] = useState({ orders_open: true, cost_per_gram: 250, banner_text: "", banner_image: null as string | null, banner_active: false, available_colors: null as string | null });
  useEffect(() => {
    tg?.ready(); tg?.expand();
    void api.registerVisitor().catch(() => undefined);
    const refreshStatus = () => { void api.status().then(setShopStatus).catch(() => undefined); };
    refreshStatus();
    const onVisible = () => { if (document.visibilityState === "visible") refreshStatus(); };
    window.addEventListener("focus", refreshStatus);
    document.addEventListener("visibilitychange", onVisible);
    return () => { window.removeEventListener("focus", refreshStatus); document.removeEventListener("visibilitychange", onVisible); };
  }, []);
  const addToCart = useCallback((product: Product) => {
    setCart(current => {
      const existing = current.find(line => line.product.id === product.id);
      if (existing) return current.map(line => line.product.id === product.id ? { ...line, quantity: Math.min(product.stock, line.quantity + 1) } : line);
      return [...current, { product, quantity: 1 }];
    });
    setTab("cart");
  }, []);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const changeLang = (value: Lang) => { setLang(value); localStorage.setItem("3d-shop-language", value); };
  const closeTutorial = () => { localStorage.setItem("3d-shop-tutorial-complete", "1"); setTutorialOpen(false); };
  return <div style={S.app}>
    <header className="mini-header"><a href="#catalog" onClick={e => { e.preventDefault(); setTab("catalog"); }} className="mini-brand"><span className="mini-logo">3D</span><span><b>PRINT SHOP</b><small>{tr(lang, "tagline")}</small></span></a><div className="mini-header-actions"><button className="mini-training" type="button" onClick={() => setTutorialOpen(true)}>{tr(lang, "tutorial")}</button><div className="mini-language" role="group" aria-label="Til / Язык"><button type="button" aria-pressed={lang === "ru"} className={lang === "ru" ? "selected" : ""} onClick={() => changeLang("ru")}>RU</button><button type="button" aria-pressed={lang === "uz"} className={lang === "uz" ? "selected" : ""} onClick={() => changeLang("uz")}>UZ</button></div><button className="mini-support" type="button" onClick={() => setTab("support")}>{tr(lang, "support")}</button></div></header>
    <nav className="mini-tabs" aria-label={lang === "ru" ? "Разделы магазина" : "Do‘kon bo‘limlari"}>{tabs.map(item => <button key={item.id} type="button" aria-current={tab === item.id ? "page" : undefined} className={tab === item.id ? "active" : ""} onClick={() => setTab(item.id)}>{tr(lang, item.label)}{item.id === "cart" && cartCount > 0 && <span className="mini-count">{cartCount}</span>}</button>)}</nav>
    <main className="mini-content">
      {tab === "catalog" && <Catalog lang={lang} addToCart={addToCart} ordersOpen={shopStatus.orders_open} banner={shopStatus} onAskSupport={(draft) => { setSupportDraft(draft); setTab("support"); }} />}
      {tab === "cart" && <Cart lang={lang} items={cart} setItems={setCart} ordersOpen={shopStatus.orders_open} />}
      {tab === "custom" && <CustomPrint lang={lang} ordersOpen={shopStatus.orders_open} costPerGram={shopStatus.cost_per_gram} colors={shopStatus.available_colors} />}
      {tab === "orders" && <MyOrders lang={lang} />}
      {tab === "profile" && <Profile lang={lang} onSupport={() => setTab("support")} onTutorial={() => setTutorialOpen(true)} />}
      {tab === "support" && <Support lang={lang} initialMessage={supportDraft} onMessageSent={() => setSupportDraft("")} />}
    </main>
    <Tutorial open={tutorialOpen} lang={lang} onClose={closeTutorial} />
    <style>{`.mini-header{height:72px;position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;padding:0 max(16px,calc((100% - 1160px)/2));background:rgba(255,255,255,.94);backdrop-filter:blur(16px);border-bottom:1px solid #e7eaff;box-shadow:0 5px 20px #536dff0b}.mini-brand{display:flex;align-items:center;gap:11px;text-decoration:none;color:#172033}.mini-logo{width:42px;height:42px;display:grid;place-items:center;border-radius:14px;background:linear-gradient(145deg,#427bff,#7146ff 65%,#ff65a3);color:#fff;font-size:15px;font-weight:850;box-shadow:0 7px 17px #6753ed3b}.mini-brand b{display:block;font-size:13px;letter-spacing:.85px}.mini-brand small{display:block;margin-top:3px;font-size:11px;color:#77819a}.mini-header-actions{display:flex;align-items:center;gap:9px}.mini-training{padding:10px 12px;border:1px solid #e5ddff;border-radius:12px;background:#f7f4ff;color:#6550cb;font-size:12px;font-weight:750;white-space:nowrap;cursor:pointer}.mini-language{display:flex;padding:3px;border:1px solid #e2e6f6;border-radius:12px;background:#f6f7ff}.mini-language button{min-width:39px;padding:8px 9px;border:0;border-radius:9px;background:transparent;color:#77819a;font-size:12px;font-weight:800;cursor:pointer}.mini-language button.selected{background:#fff;color:#554bd1;box-shadow:0 2px 8px #4652a322}.mini-support{padding:11px 16px;border:1px solid #d9defe;border-radius:12px;background:linear-gradient(120deg,#f2f4ff,#fff2fa);color:#5a4edb;text-decoration:none;font-size:13px;font-weight:750}.mini-tabs{position:sticky;top:72px;z-index:18;display:flex;justify-content:center;overflow:auto;background:rgba(255,255,255,.93);backdrop-filter:blur(14px);border-bottom:1px solid #e7eaff;padding:0 10px;scrollbar-width:none}.mini-tabs::-webkit-scrollbar{display:none}.mini-tabs button{position:relative;white-space:nowrap;padding:16px 17px;border:0;border-bottom:3px solid transparent;background:transparent;color:#727d96;font-size:13px;font-weight:700;cursor:pointer}.mini-tabs button.active{border-image:linear-gradient(90deg,#4779ff,#944bff,#ff68a4) 1;color:#574dde}.mini-count{margin-left:6px;padding:3px 7px;border-radius:10px;background:linear-gradient(120deg,#5c7bff,#a64cff);color:#fff;font-size:10px}.mini-content{max-width:1160px;min-height:calc(100vh - 138px);margin:0 auto;padding:28px 20px 60px}.mini-content .store-primary-button{width:100%;min-height:52px;border:0;border-radius:14px;padding:14px 18px;background:linear-gradient(105deg,#4b79ff,#8050ff 58%,#e755ae);color:#fff;font-size:15px;font-weight:800;letter-spacing:.1px;cursor:pointer;box-shadow:0 8px 19px #6d58e83b}.mini-content .store-primary-button:disabled{background:linear-gradient(105deg,#8c9bea,#a28ce0 58%,#d390b6);color:#fff;opacity:.9;box-shadow:none;cursor:not-allowed}.mini-content button{transition:transform .16s ease,filter .16s ease,box-shadow .16s ease}.mini-content button:not(:disabled):active{transform:scale(.98)}@media(max-width:560px){.mini-header{height:62px;padding:0 10px}.mini-header-actions{gap:5px}.mini-language button{min-width:32px;padding:7px 5px}.mini-support{padding:8px 8px;font-size:11px}.mini-training{padding:8px 8px;font-size:11px}.mini-tabs{top:62px;justify-content:flex-start}.mini-tabs button{padding:14px 13px;font-size:12px}.mini-content{padding:21px 13px 38px}}`}</style>
  </div>;
}
