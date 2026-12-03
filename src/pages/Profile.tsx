import { useEffect, useState } from "react";
import { S } from "../styles";
const tg = (window as any).Telegram?.WebApp;
export default function Profile() {
  const [u, setU] = useState<any>(null);
  useEffect(() => {
    const raw = tg?.initDataUnsafe?.user;
    setU(raw || null);
  }, []);
  return (
    <div>
      <h1 style={S.h1}>Профиль</h1>
      <div style={S.card}>
        {u ? (<>
          <div style={{fontSize: 16, fontWeight: 600}}>{u.first_name} {u.last_name || ""}</div>
          {u.username && <div style={{color: "#666"}}>@{u.username}</div>}
          <div style={{fontSize: 12, color: "#999", marginTop: 6}}>Telegram ID: {u.id}</div>
        </>) : <div style={{color: "#666"}}>Профиль доступен только в Telegram</div>}
      </div>
    </div>
  );
}
