import { useEffect, useState } from "react";
import { tr, type Lang } from "../i18n";

export default function Tutorial({ open, lang, onClose }: { open: boolean; lang: Lang; onClose: () => void }) {
  const [step, setStep] = useState(0);
  useEffect(() => { if (open) setStep(0); }, [open]);
  if (!open) return null;
  const steps = [
    [tr(lang, "tutorialStep1Title"), tr(lang, "tutorialStep1Body")],
    [tr(lang, "tutorialStep2Title"), tr(lang, "tutorialStep2Body")],
    [tr(lang, "tutorialStep3Title"), tr(lang, "tutorialStep3Body")],
  ];
  return <div className="tutorial-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="tutorial-card" role="dialog" aria-modal="true" aria-labelledby="tutorial-title">
      <button type="button" className="tutorial-close" aria-label={tr(lang, "close")} onClick={onClose}>×</button>
      <span className="tutorial-kicker">3D PRINT SHOP · {step + 1} / {steps.length}</span>
      <h2 id="tutorial-title">{tr(lang, "tutorialTitle")}</h2>
      <p className="tutorial-intro">{tr(lang, "tutorialIntro")}</p>
      <div className="tutorial-progress">{steps.map((_, index) => <span key={index} className={index <= step ? "active" : ""} />)}</div>
      <article className="tutorial-step"><span className="tutorial-step-number">0{step + 1}</span><h3>{steps[step][0]}</h3><p>{steps[step][1]}</p>{step === 0 && <a href="https://www.crealitycloud.com/ru" target="_blank" rel="noreferrer">{lang === "ru" ? "Открыть Creality Cloud →" : "Creality Cloud’ni ochish →"}</a>}</article>
      <div className="tutorial-actions">{step > 0 && <button type="button" className="tutorial-secondary" onClick={() => setStep(step - 1)}>{tr(lang, "tutorialBack")}</button>}<button type="button" className="tutorial-primary" onClick={() => step === steps.length - 1 ? onClose() : setStep(step + 1)}>{step === steps.length - 1 ? tr(lang, "tutorialDone") : tr(lang, "tutorialNext")}</button></div>
    </section>
    <style>{`.tutorial-overlay{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:18px;background:#10182c99;backdrop-filter:blur(7px)}.tutorial-card{position:relative;width:min(100%,480px);padding:27px;border:1px solid #e6e8ff;border-radius:24px;background:linear-gradient(150deg,#fff,#f7f7ff 68%,#fff3fa);box-shadow:0 24px 90px #10182c55;color:#182033}.tutorial-close{position:absolute;right:14px;top:12px;width:36px;height:36px;border:0;border-radius:50%;background:#eef0fa;color:#5b6580;font-size:24px;cursor:pointer}.tutorial-kicker{color:#6654dd;font-size:11px;font-weight:850;letter-spacing:1.2px}.tutorial-card h2{margin:10px 40px 6px 0;font-size:24px;line-height:1.2}.tutorial-intro{margin:0;color:#738098;font-size:14px;line-height:1.5}.tutorial-progress{display:flex;gap:6px;margin:20px 0}.tutorial-progress span{height:4px;flex:1;border-radius:8px;background:#e3e6f2}.tutorial-progress span.active{background:linear-gradient(90deg,#527aff,#b14de8)}.tutorial-step{min-height:165px;padding:19px;border:1px solid #e3e6f5;border-radius:17px;background:#fff}.tutorial-step-number{display:inline-grid;place-items:center;width:35px;height:35px;border-radius:12px;background:#eef1ff;color:#5d54d5;font-size:12px;font-weight:850}.tutorial-step h3{margin:13px 0 6px;font-size:18px}.tutorial-step p{margin:0;color:#66738d;font-size:14px;line-height:1.55}.tutorial-step a{display:inline-block;margin-top:12px;color:#365fe7;font-size:13px;font-weight:750;text-decoration:none}.tutorial-actions{display:flex;justify-content:flex-end;gap:9px;margin-top:17px}.tutorial-actions button{padding:11px 16px;border-radius:12px;font-size:14px;font-weight:750;cursor:pointer}.tutorial-secondary{border:1px solid #dfe3f0;background:white;color:#58647e}.tutorial-primary{border:0;background:linear-gradient(110deg,#4b79ff,#8050ff 58%,#e755ae);color:#fff;box-shadow:0 8px 20px #7358dc33}@media(max-width:480px){.tutorial-card{padding:22px}.tutorial-card h2{font-size:21px}}`}</style>
  </div>;
}
