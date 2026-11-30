"use client";
import { useId, useState } from "react";

export default function ProofForm({ busy, cta, onSubmit }: { busy: boolean; cta: string; onSubmit: (text: string, link: string) => void }) {
  const uid = useId();
  const [text, setText] = useState("");
  const [link, setLink] = useState("");
  return (
    <div className="mt-3 space-y-3 rounded-xl bg-night p-3 text-cloud">
      <div>
        <label className="label" htmlFor={`${uid}-t`}>What did you do?</label>
        <textarea id={`${uid}-t`} className="input min-h-[88px]" value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} placeholder="Read chapters 3 and 4. Key idea: ..." />
      </div>
      <div>
        <label className="label" htmlFor={`${uid}-l`}>Link as proof (optional)</label>
        <input id={`${uid}-l`} className="input" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" inputMode="url" />
      </div>
      <button type="button" className="btn-primary" disabled={busy || text.trim().length < 10} onClick={() => onSubmit(text, link)}>{cta}</button>
      {text.trim().length < 10 && <p className="text-xs text-mist">Write at least 10 characters.</p>}
    </div>
  );
}
