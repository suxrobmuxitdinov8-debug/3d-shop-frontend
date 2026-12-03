import { useEffect, useState } from "react";
import Catalog from "./pages/Catalog";
import MyOrders from "./pages/MyOrders";
import Profile from "./pages/Profile";
import { S } from "./styles";
const tg = (window as any).Telegram?.WebApp;
type Tab = "catalog" | "orders" | "profile";
export default function App() {
  const [tab, setTab] = useState<Tab>("catalog");
  useEffect(() => { tg?.ready(); tg?.expand(); }, []);
  return (
    <div style={S.app}>
      <div style={S.tabs}>
        <div style={S.tab(tab==="catalog")} onClick={()=>setTab("catalog")}>🛍 Каталог</div>
        <div style={S.tab(tab==="orders")} onClick={()=>setTab("orders")}>📦 Заказы</div>
        <div style={S.tab(tab==="profile")} onClick={()=>setTab("profile")}>👤 Профиль</div>
      </div>
      <div style={S.content}>
        {tab==="catalog" && <Catalog />}
        {tab==="orders" && <MyOrders />}
        {tab==="profile" && <Profile />}
      </div>
    </div>
  );
}
