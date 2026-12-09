"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AcceptTerms() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="mt-5">
      <button
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError(null);
          const res = await fetch("/api/partners/work/agreement", { method: "POST" });
          if (res.ok) router.refresh();
          else {
            setError("Couldn't save that. Try again or text Ben.");
            setBusy(false);
          }
        }}
        className="rounded-lg bg-sky-500 px-5 py-3 font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-50"
      >
        I&apos;m in
      </button>
      {error ? <p className="mt-2 text-sm text-rose-300">{error}</p> : null}
    </div>
  );
}

export function SignOut() {
  return (
    <button
      onClick={async () => {
        await fetch("/api/partners/logout", { method: "POST" });
        window.location.href = "/partners/login";
      }}
      className="text-sm text-slate-400 underline hover:text-white"
    >
      Sign out
    </button>
  );
}
