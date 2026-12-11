import { useEffect, useState } from "react";
import { S } from "../styles";
const tg = (window as any).Telegram?.WebApp;
export default function Profile({ onSupport }: { onSupport: () => void }) {
  const [user, setUser] = useState<any>(null);
  useEffect(() => { setUser(tg?.initDataUnsafe?.user || null); }, []);
  return <div><span className="store-eyebrow">АККАУНТ</span><h1 style={S.h1}>Профиль</h1><section style={S.card}>
    {user ? <><div style={{ fontSize: 17, fontWeight: 750 }}>{user.first_name} {user.last_name || ""}</div>{user.username && <div style={{ marginTop: 4, color: "#758198" }}>@{user.username}</div>}<div style={{ marginTop: 8, fontSize: 11, color: "#9aa3b2" }}>Telegram ID: {user.id}</div></> : <div style={{ color: "#667085" }}>Профиль откроется в Telegram.</div>}
  </section><section style={S.card}><h2 style={S.h2}>Нужна помощь?</h2><p style={{ color: "#758198", fontSize: 13 }}>Напишите нам — ответим вам прямо в Telegram.</p><button type="button" onClick={onSupport} className="profile-support">Написать в поддержку →</button></section><style>{`.profile-support{display:inline-block;padding:13px 17px;border:0;border-radius:12px;background:linear-gradient(110deg,#4b79ff,#8050ff 58%,#e755ae);color:#fff;font-size:14px;font-weight:750;text-decoration:none;cursor:pointer}`}</style></div>;
}
