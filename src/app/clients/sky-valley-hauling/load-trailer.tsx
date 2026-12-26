"use client";

import { useMemo, useState } from "react";
import { ArrowCounterClockwise, ArrowDown, ChatCircleText, Plus } from "@phosphor-icons/react";
import { BUSINESS, LOAD_EVENT, LOAD_ITEMS, TOWNS, loadSummary, smsWith, type ItemKey, type LoadDetail } from "./data";
import { Junk } from "./art";

/**
 * Tap what you've got, watch it land in the trailer, and get the text
 * message already written. Deliberately shows NO dollar figures: Sky
 * Valley quotes from photos and hasn't given us prices.
 */

const BED = { x: 34, y: 58, w: 532, h: 196 };
const SIZE = Object.fromEntries(LOAD_ITEMS.map((i) => [i.key, i])) as Record<ItemKey, (typeof LOAD_ITEMS)[number]>;

/** Pack pieces left to right in rows from the floor up. null = no room. */
function pack(load: readonly ItemKey[]) {
  const out: { key: ItemKey; x: number; y: number }[] = [];
  let x = 0;
  let floor = 0;
  let rowH = 0;
  for (const key of load) {
    const { w, h } = SIZE[key];
    if (x + w > BED.w) {
      floor += rowH + 3;
      x = 0;
      rowH = 0;
    }
    if (floor + h > BED.h) return null;
    out.push({ key, x: BED.x + x, y: BED.y + BED.h - floor - h });
    x += w + 7;
    rowH = Math.max(rowH, h);
  }
  return out;
}

const EXAMPLE = pack(["couch", "fridge", "boxes", "brush", "lumber", "mattress", "boxes"]) ?? [];

export default function LoadTrailer() {
  const [load, setLoad] = useState<ItemKey[]>([]);
  const [town, setTown] = useState<string>(TOWNS[0]);
  const [full, setFull] = useState(false);

  const placed = useMemo(() => pack(load) ?? [], [load]);
  const summary = loadSummary(load);
  const message = `Hi Sky Valley! I'm in ${town}. I need hauled: ${summary || "a few things"}. Here are my photos:`;

  function add(key: ItemKey) {
    const next = [...load, key];
    if (pack(next)) setLoad(next);
    else setFull(true);
  }
  function remove(i: number) {
    setLoad(load.filter((_, n) => n !== i));
    setFull(false);
  }
  function toForm() {
    window.dispatchEvent(new CustomEvent<LoadDetail>(LOAD_EVENT, { detail: { summary, town } }));
    document.getElementById("quote")?.scrollIntoView();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:gap-10">
      <div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
          {LOAD_ITEMS.map((it) => (
            <button key={it.key} type="button" onClick={() => add(it.key)} className="group relative flex flex-col items-center gap-2 rounded-2xl bg-white px-1.5 pb-3 pt-4 shadow-[0_3px_0_#b9cbdb] ring-1 ring-[#0d2240]/12 transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none">
              <svg viewBox={`0 0 ${it.w} ${it.h}`} className="h-11 w-[68px]" aria-hidden="true"><Junk kind={it.key} /></svg>
              <span className="text-center text-[14px] font-semibold leading-tight"><span className="sr-only">Add </span>{it.label}</span>
              <span className="absolute right-1.5 top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#e8a91f]" aria-hidden="true"><Plus size={12} weight="bold" /></span>
            </button>
          ))}
        </div>

        <svg viewBox="0 40 680 310" className="mt-6 w-full" role="img" aria-label={summary ? `Trailer loaded with ${summary}` : "Empty trailer"}>
          <ellipse cx="320" cy="338" rx="318" ry="9" fill="#0d2240" opacity="0.14" />
          <rect x="22" y="48" width="556" height="212" rx="6" fill="#d3e0ea" />
          <path d="M118 48v212M214 48v212M310 48v212M406 48v212M502 48v212" stroke="#bccddb" strokeWidth="8" />
          {/* faint example load until they add something */}
          {!load.length && EXAMPLE.map((p, i) => (
            <g key={i} opacity="0.22" transform={`translate(${p.x} ${p.y})`}><Junk kind={p.key} /></g>
          ))}
          {placed.map((p, i) => (
            <g key={i} transform={`translate(${p.x} ${p.y})`}>
              <g className="sv-drop cursor-pointer" onClick={() => remove(i)}><Junk kind={p.key} /></g>
            </g>
          ))}
          <path d="M14 44h10v216H14zM576 44h10v216h-10z" fill="#1b2735" />
          <path d="M14 254h572v32H14z" fill="#1b2735" />
          <path d="M24 270h552" stroke="#e8a91f" strokeWidth="5" />
          <path d="M586 268h74v11h-74zM646 262h22v20h-22z" fill="#101a27" />
          {[236, 316].map((x) => (
            <g key={x}>
              <circle cx={x} cy={302} r="33" fill="#0b1524" />
              <circle cx={x} cy={302} r="19" fill="#d5dde5" />
              <circle cx={x} cy={302} r="6" fill="#e8a91f" />
            </g>
          ))}
        </svg>
        <div className="mt-3 flex min-h-[48px] items-center justify-between gap-4">
          <p className="text-[15px] leading-snug text-[#0d2240]/80" aria-live="polite">
            {full ? "That's a full trailer. Send photos of the rest and we'll sort it out." : load.length ? "Tap a piece in the trailer to take it back out." : "Tap something above to load it up."}
          </p>
          <button type="button" onClick={() => { setLoad([]); setFull(false); }} disabled={!load.length} className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl px-3 text-[15px] font-semibold hover:bg-white disabled:opacity-40">
            <ArrowCounterClockwise size={18} weight="bold" /> Start over
          </button>
        </div>
      </div>

      <div className="flex flex-col rounded-3xl bg-[#0d2240] p-6 text-white sm:p-7">
        <label className="block">
          <span className="text-[15px] font-semibold text-white/85">Where&rsquo;s the pickup?</span>
          <select className="sv-input mt-2" value={town} onChange={(e) => setTown(e.target.value)}>
            {TOWNS.map((t) => <option key={t}>{t}</option>)}
            <option value="a nearby town">Somewhere else nearby</option>
          </select>
        </label>
        <p className="mt-6 text-[15px] font-semibold text-white/85">Your text, already written</p>
        <p className="mt-2 rounded-2xl rounded-br-sm bg-[#1c6f78] p-4 text-[17px] leading-relaxed">{message}</p>
        <div className="mt-6 grid gap-3 lg:mt-auto lg:pt-6">
          <a href={smsWith(message)} className="sv-btn sv-btn-gold w-full"><ChatCircleText size={22} weight="fill" /> Text this list</a>
          <button type="button" onClick={toForm} className="sv-btn sv-btn-glass w-full">Use the form <ArrowDown size={18} weight="bold" /></button>
        </div>
        <p className="mt-4 text-[14px] leading-relaxed text-white/75">
          Add your photos and hit send to {BUSINESS.phoneDisplay}. We can usually quote it right from the photos.
        </p>
      </div>
    </div>
  );
}
