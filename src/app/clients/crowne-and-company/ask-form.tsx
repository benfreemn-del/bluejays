"use client";

import { useState } from "react";

/** "Ask about an item" form. Posts to /api/clients/inquire (routes to BlueJays while this is a preview). */
export default function AskForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    setState("sending");
    try {
      const res = await fetch("/api/clients/inquire", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug: "crowne-and-company", formType: "Ask about an item", ...data }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done")
    return (
      <div className="cc-form-done" role="status">
        <p className="cc-script">Thank you!</p>
        <p>We got your note and will get back to you soon.</p>
      </div>
    );

  return (
    <form className="cc-form" onSubmit={onSubmit}>
      <div className="cc-form-row">
        <label>
          <span>Your name</span>
          <input name="name" required autoComplete="name" />
        </label>
        <label>
          <span>Phone (optional)</span>
          <input name="phone" type="tel" autoComplete="tel" />
        </label>
      </div>
      <label>
        <span>Email</span>
        <input name="email" required type="email" autoComplete="email" />
      </label>
      <label>
        <span>What caught your eye?</span>
        <textarea name="message" required rows={4} placeholder="The green velvet jacket from Tuesday's post, size, price, is it still there…" />
      </label>
      <button type="submit" className="cc-btn" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Send my question"}
      </button>
      {state === "error" && <p className="cc-form-err">That didn&rsquo;t go through. Please message us on Instagram or Facebook.</p>}
    </form>
  );
}
