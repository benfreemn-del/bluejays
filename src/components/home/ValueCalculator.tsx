"use client";

import { useState } from "react";

/* Value calculator (Ben 2026-12-11): two sliders, new customers a month and
   what one customer is worth, so a prospect sees what a site that gets found
   and called is worth to them. Year-one cost is the $997 website alone; the
   $29/month care plan starts after year one. The 2-a-month default (Ben, 2026-12-11 email) is what
   BlueJays clients average after their first year. Presets are rough starting
   points, not industry statistics. */

const WEBSITE_PRICE = 997;
const PRESETS = [
  { label: "Landscaping job", value: 1500 },
  { label: "Plumbing call", value: 350 },
  { label: "House cleaning", value: 180 },
  { label: "Electrical job", value: 600 },
];

const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

export default function ValueCalculator() {
  const [customers, setCustomers] = useState(2);
  const [value, setValue] = useState(500);
  const yearly = customers * 12 * value;
  const breakEven = Math.max(1, Math.ceil(WEBSITE_PRICE / value));
  const multiple = yearly / WEBSITE_PRICE;

  return (
    <div className="bj-calc-card">
      <label className="bj-calc-field">
        <span className="bj-calc-label">
          New customers a month <strong>{customers}</strong>
        </span>
        <input type="range" min={1} max={20} step={1} value={customers} onChange={(e) => setCustomers(Number(e.target.value))} aria-label="New customers a month" />
        <small>Our clients average about 2 a month after their first year.</small>
      </label>

      <label className="bj-calc-field">
        <span className="bj-calc-label">
          What one customer is worth <strong>{money(value)}</strong>
        </span>
        <input type="range" min={50} max={5000} step={50} value={value} onChange={(e) => setValue(Number(e.target.value))} aria-label="Average value of one customer" />
        <small>Rough starting points, slide to yours:</small>
        <span className="bj-calc-presets">
          {PRESETS.map((p) => (
            <button key={p.label} type="button" className={value === p.value ? "is-on" : ""} onClick={() => setValue(p.value)}>
              {p.label} {money(p.value)}
            </button>
          ))}
        </span>
      </label>

      <div className="bj-calc-out">
        <div>
          <span>Extra revenue in a year</span>
          <strong>{money(yearly)}</strong>
        </div>
        <p>
          The website is {money(WEBSITE_PRICE)} once. It pays for itself after{" "}
          <b>{breakEven} {breakEven === 1 ? "customer" : "customers"}</b>, then it is about{" "}
          <b>{multiple >= 10 ? Math.round(multiple) : multiple.toFixed(1)}x</b> what you paid, every year.
        </p>
      </div>
    </div>
  );
}
