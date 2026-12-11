import { useCallback, useEffect, useState } from "react";
import Catalog from "./pages/Catalog";
import Cart from "./pages/Cart";
import CustomPrint from "./pages/CustomPrint";
import MyOrders from "./pages/MyOrders";
import Profile from "./pages/Profile";
import { api } from "./api";
import type { Product } from "./types";
import { S } from "./styles";
const tg = (window as any).Telegram?.WebApp;
type Tab = "catalog" | "cart" | "custom" | "orders" | "profile";
type Line = { product: Product; quantity: number };
const tabs: Array<{ id: Tab; label: string }> = [{ id: "catalog", label: "Каталог" }, { id: "cart", label: "Корзина" }, { id: "custom", label: "Печать на заказ" }, { id: "orders", label: "Мои заказы" }, { id: "profile", label: "Профиль" }];
export default function App() {
  const [tab, setTab] = useState<Tab>("catalog");
  const [cart, setCart] = useState<Line[]>([]);
  const [shopStatus, setShopStatus] = useState({ orders_open: true, cost_per_gram: 250, banner_text: "", banner_image: null as string | null, banner_active: false, available_colors: null as string | null });
  useEffect(() => { tg?.ready(); tg?.expand(); api.status().then(setShopStatus).catch(() => setShopStatus(current => ({ ...current, orders_open: false }))); }, []);
  const addToCart = useCallback((product: Product) => {
    setCart(current => {
      const existing = current.find(line => line.product.id === product.id);
      if (existing) return current.map(line => line.product.id === product.id ? { ...line, quantity: Math.min(product.stock, line.quantity + 1) } : line);
      return [...current, { product, quantity: 1 }];
    });
    setTab("cart");
  }, []);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  return <div style={S.app}>
    <header className="mini-header"><a href="#catalog" onClick={e => { e.preventDefault(); setTab("catalog"); }} className="mini-brand"><span className="mini-logo">3D</span><span><b>PRINT SHOP</b><small>Печать и модели</small></span></a><a className="mini-support" href="https://t.me/suxrobmuxitdinov" target="_blank" rel="noreferrer">Поддержка</a></header>
    <nav className="mini-tabs" aria-label="Разделы магазина">{tabs.map(item => <button key={item.id} type="button" aria-current={tab === item.id ? "page" : undefined} className={tab === item.id ? "active" : ""} onClick={() => setTab(item.id)}>{item.label}{item.id === "cart" && cartCount > 0 && <span className="mini-count">{cartCount}</span>}</button>)}</nav>
    <main className="mini-content">
      {tab === "catalog" && <Catalog addToCart={addToCart} ordersOpen={shopStatus.orders_open} banner={shopStatus} />}
      {tab === "cart" && <Cart items={cart} setItems={setCart} ordersOpen={shopStatus.orders_open} />}
      {tab === "custom" && <CustomPrint ordersOpen={shopStatus.orders_open} costPerGram={shopStatus.cost_per_gram} colors={shopStatus.available_colors} />}
      {tab === "orders" && <MyOrders />}
      {tab === "profile" && <Profile />}
    </main>
    <style>{`.mini-header{height:68px;position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;padding:0 max(16px,calc((100% - 1160px)/2));background:#fff;border-bottom:1px solid #e9edf4}.mini-brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:#172033}.mini-logo{width:38px;height:38px;display:grid;place-items:center;border-radius:11px;background:linear-gradient(145deg,#3478f6,#2154d8);color:#fff;font-size:14px;font-weight:800}.mini-brand b{display:block;font-size:12px;letter-spacing:.7px}.mini-brand small{display:block;margin-top:3px;font-size:10px;color:#8490a3}.mini-support{padding:9px 13px;border:1px solid #dce6f8;border-radius:9px;color:#2059ce;text-decoration:none;font-size:12px;font-weight:700}.mini-tabs{position:sticky;top:68px;z-index:18;display:flex;justify-content:center;overflow:auto;background:#fff;border-bottom:1px solid #e9edf4;padding:0 10px}.mini-tabs button{position:relative;white-space:nowrap;padding:14px 16px;border:0;border-bottom:2px solid transparent;background:transparent;color:#6b778c;font-size:12px;font-weight:650;cursor:pointer}.mini-tabs button.active{border-color:#3478f6;color:#2059ce}.mini-count{margin-left:6px;padding:2px 6px;border-radius:10px;background:#eaf1ff;color:#2059ce;font-size:10px}.mini-content{max-width:1160px;min-height:calc(100vh - 126px);margin:0 auto;padding:24px 20px 60px}@media(max-width:560px){.mini-header{height:60px;padding:0 13px}.mini-tabs{top:60px;justify-content:flex-start}.mini-tabs button{padding:13px 12px;font-size:11px}.mini-content{padding:18px 13px 40px}}`}</style>
  </div>;
}
