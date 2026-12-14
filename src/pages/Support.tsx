import { useState } from "react";
import { api } from "../api";
import { S } from "../styles";
import { tr, type Lang } from "../i18n";

export default function Support({ lang, initialMessage = "", onMessageSent }: { lang: Lang; initialMessage?: string; onMessageSent?: () => void }) {
  const [message, setMessage] = useState(initialMessage);
  const [orderId, setOrderId] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string }>({ ok: false, text: "" });
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy || message.trim().length < 5) return;
    setBusy(true); setResult({ ok: false, text: "" });
    try {
      await api.support(message.trim(), orderId ? Number(orderId) : undefined);
      setResult({ ok: true, text: tr(lang, "supportSent") });
      setMessage(""); setOrderId("");
      onMessageSent?.();
    } catch (error) {
      setResult({ ok: false, text: error instanceof Error ? error.message : tr(lang, "supportFailed") });
    } finally { setBusy(false); }
  };
  return <div className="support-page">
    <div className="support-hero"><span className="store-eyebrow">{tr(lang, "connected")}</span><h1 style={S.h1}>{tr(lang, "support")}</h1><p>{tr(lang, "describeIssue")}</p></div>
    <form className="support-form" onSubmit={submit}>
      <label>{tr(lang, "question")}<textarea required minLength={5} maxLength={3000} rows={6} placeholder={tr(lang, "questionPlaceholder")} value={message} onChange={event => setMessage(event.target.value)} /></label>
      <label>{tr(lang, "orderNumber")} <span className="support-optional">{tr(lang, "optional")}</span><input inputMode="numeric" type="number" min="1" placeholder={tr(lang, "orderExample")} value={orderId} onChange={event => setOrderId(event.target.value)} /></label>
      <div className="support-hint">{tr(lang, "supportHint")}</div>
      {result.text && <div className={`support-result ${result.ok ? "success" : "error"}`} role="status">{result.text}</div>}
      <button className="store-primary-button support-submit" type="submit" disabled={busy || message.trim().length < 5}>{busy ? tr(lang, "sendingMessage") : tr(lang, "sendMessage")}</button>
    </form>
    <style>{`.support-page{max-width:760px;margin:0 auto}.support-hero{margin:2px 0 18px;padding:24px 25px;border:1px solid #e4e5ff;border-radius:23px;background:radial-gradient(circle at 90% 10%,#ffc8e4 0,transparent 27%),linear-gradient(115deg,#eff3ff,#fff2fa 65%,#fff5e9);box-shadow:0 12px 30px #6757df13}.support-hero h1{margin:9px 0 6px!important;font-size:clamp(24px,4vw,32px)!important}.support-hero p{margin:0;color:#69758e;font-size:14px;line-height:1.55}.support-form{display:grid;gap:16px;padding:22px;border:1px solid #e5e8fb;border-radius:22px;background:linear-gradient(145deg,#fff,#fcfbff);box-shadow:0 13px 32px #5367c911}.support-form label{display:grid;gap:8px;color:#48546e;font-size:13px;font-weight:750}.support-form textarea,.support-form input{box-sizing:border-box;width:100%;padding:14px;border:1px solid #dfe3f4;border-radius:13px;background:#fff;color:#172033;font:inherit;font-weight:450;resize:vertical}.support-form textarea:focus,.support-form input:focus{outline:3px solid #7465ff25;border-color:#8875ff}.support-optional{color:#929ab0;font-weight:500}.support-hint{color:#79839b;font-size:12px;line-height:1.5}.support-result{padding:13px 15px;border-radius:13px;font-size:14px;line-height:1.45}.support-result.success{border:1px solid #b8efd3;background:#e8fff2;color:#146c43}.support-result.error{border:1px solid #f3c8ce;background:#fff0f2;color:#922b40}.support-submit{min-height:62px!important;padding:18px 24px!important;border-radius:17px!important;font-size:17px!important}.support-submit:disabled{opacity:.84}@media(max-width:520px){.support-hero{padding:20px;border-radius:20px}.support-form{padding:17px;border-radius:19px}.support-submit{min-height:60px!important;font-size:16px!important}}`}</style>
  </div>;
}
