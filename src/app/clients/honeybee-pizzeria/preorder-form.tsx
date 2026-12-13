"use client";

import { useState } from "react";

/** Sunday Bunday pre-order. Posts to /api/clients/inquire (routes to BlueJays while this is a preview). */
export default function PreorderForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    setState("sending");
    try {
      const res = await fetch("/api/clients/inquire", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug: "honeybee-pizzeria", formType: "Sunday Bunday pre-order", ...data }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done")
    return (
      <div className="hb-form-done" role="status">
        <p className="hb-form-done-big">You&rsquo;re on the list.</p>
        <p>Your pre-order is in for Sunday. Questions or changes? Call {"(360) 932-2969"}.</p>
      </div>
    );

  return (
    <form className="hb-form" onSubmit={onSubmit}>
      <div className="hb-form-row">
        <label>
          <span>Your name</span>
          <input name="name" required autoComplete="name" />
        </label>
        <label>
          <span>Phone</span>
          <input name="phone" required type="tel" autoComplete="tel" />
        </label>
      </div>
      <label>
        <span>Email</span>
        <input name="email" required type="email" autoComplete="email" />
      </label>
      <div className="hb-form-row">
        <label>
          <span>Cinnamon rolls</span>
          <input name="cinnamonRolls" type="number" min={0} max={48} defaultValue={2} inputMode="numeric" />
        </label>
        <label>
          <span>Sweet &amp; savory rolls</span>
          <input name="sweetSavoryRolls" type="number" min={0} max={48} defaultValue={0} inputMode="numeric" />
        </label>
      </div>
      <label>
        <span>Pickup time Sunday (we open at 9)</span>
        <select name="pickup" defaultValue="9:00 to 10:00">
          <option>9:00 to 10:00</option>
          <option>10:00 to 11:00</option>
          <option>11:00 to 12:00</option>
          <option>Afternoon</option>
        </select>
      </label>
      <button type="submit" className="hb-btn hb-btn-lg" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Reserve my rolls"}
      </button>
      {state === "error" && <p className="hb-form-err">That didn&rsquo;t go through. Please call {"(360) 932-2969"} and we&rsquo;ll set them aside.</p>}
      <p className="hb-form-fine">Pre-orders close 6 PM Saturday. Walk-ins welcome from 9 AM until they sell out.</p>
    </form>
  );
}
