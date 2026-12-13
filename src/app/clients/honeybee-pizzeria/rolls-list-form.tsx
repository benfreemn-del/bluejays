"use client";

import { useState } from "react";

/** "Rolls List" email signup. Posts to /api/clients/inquire (routes to BlueJays while this is a preview). */
export default function RollsListForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    setState("sending");
    try {
      const res = await fetch("/api/clients/inquire", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug: "honeybee-pizzeria", formType: "Rolls List signup", list: "Sunday rolls email list", ...data }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="hb-list">
      <p className="hb-list-title">Join the Rolls List</p>
      <p className="hb-list-sub">One email Saturday when the rolls are on for Sunday, plus first word on new specials. No spam.</p>
      {state === "done" ? (
        <p className="hb-list-done" role="status">You&rsquo;re on the Rolls List. See you Sunday.</p>
      ) : (
        <form className="hb-list-form" onSubmit={onSubmit}>
          <input name="name" required placeholder="First name" autoComplete="given-name" aria-label="First name" />
          <input name="email" required type="email" placeholder="Email" autoComplete="email" aria-label="Email" />
          <button type="submit" className="hb-btn hb-btn-honey" disabled={state === "sending"}>
            {state === "sending" ? "Joining…" : "Join"}
          </button>
        </form>
      )}
      {state === "error" && <p className="hb-list-err">That didn&rsquo;t go through. Please try again.</p>}
    </div>
  );
}
