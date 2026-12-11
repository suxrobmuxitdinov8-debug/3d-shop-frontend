import { useEffect, useState } from "react";
import { S } from "../styles";
const tg = (window as any).Telegram?.WebApp;
export default function Profile() {
  const [user, setUser] = useState<any>(null);
  useEffect(() => { setUser(tg?.initDataUnsafe?.user || null); }, []);
  return <div><span className="store-eyebrow">АККАУНТ</span><h1 style={S.h1}>Профиль</h1><section style={S.card}>
    {user ? <><div style={{ fontSize: 17, fontWeight: 750 }}>{user.first_name} {user.last_name || ""}</div>{user.username && <div style={{ marginTop: 4, color: "#758198" }}>@{user.username}</div>}<div style={{ marginTop: 8, fontSize: 11, color: "#9aa3b2" }}>Telegram ID: {user.id}</div></> : <div style={{ color: "#667085" }}>Профиль откроется в Telegram.</div>}
  </section><section style={S.card}><h2 style={S.h2}>Нужна помощь?</h2><p style={{ color: "#758198", fontSize: 13 }}>Напишите нам — поможем с заказом, моделью или доставкой.</p><a href="https://t.me/suxrobmuxitdinov" target="_blank" rel="noreferrer" className="profile-support">Написать в поддержку</a></section><style>{`.profile-support{display:inline-block;padding:10px 14px;border-radius:9px;background:#2867e8;color:#fff;font-size:13px;font-weight:700;text-decoration:none}`}</style></div>;
}
