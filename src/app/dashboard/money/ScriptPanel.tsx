/**
 * The BlueJays call script, shown on Ben's call sheet and on partner pages.
 * Content lives in src/lib/money-maker/call-script.ts.
 */
import { SCRIPT_STEPS, OBJECTIONS, VOICE_TIPS, VOICEMAIL, fillScript } from "@/lib/money-maker/call-script";

export default function ScriptPanel({ me, partner, phone }: { me: string; partner: boolean; phone?: string }) {
  const f = (t: string) => fillScript(t, { me, partner, phone, noticed: "[the one thing on their card]" });
  return (
    <details className="rounded-xl border border-violet-400/25 bg-violet-400/5 p-4 text-sm text-slate-200">
      <summary className="cursor-pointer font-semibold text-violet-200">The call script (open before your first call)</summary>
      <div className="mt-3 space-y-3">
        {SCRIPT_STEPS.map((s) => (
          <div key={s.title} className="rounded-lg bg-white/[0.04] p-3">
            <div className="font-semibold">{s.title}</div>
            <p className="mt-1 text-[15px] leading-relaxed">&ldquo;{f(s.say)}&rdquo;</p>
            <p className="mt-1.5 text-xs text-violet-200/90">
              <span className="font-semibold">How: </span>
              {s.how}
            </p>
          </div>
        ))}
        <div className="rounded-lg bg-white/[0.04] p-3">
          <div className="font-semibold">Voicemail (live, in your own voice)</div>
          <p className="mt-1 leading-relaxed">&ldquo;{f(VOICEMAIL)}&rdquo;</p>
        </div>
        <div>
          <div className="mt-2 font-semibold text-violet-200">When they push back</div>
          <div className="mt-2 space-y-2">
            {OBJECTIONS.map((o) => (
              <div key={o.they} className="rounded-lg bg-white/[0.04] p-3">
                <div className="font-semibold">{o.they}</div>
                <p className="mt-1 leading-relaxed">&ldquo;{f(o.you)}&rdquo;</p>
                <p className="mt-1 text-xs text-slate-400">{o.why}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="mt-2 font-semibold text-violet-200">How to sound</div>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {VOICE_TIPS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </details>
  );
}
