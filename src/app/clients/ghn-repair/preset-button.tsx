"use client";

import { ArrowRight } from "@phosphor-icons/react";
import { PRESET_EVENT, type Preset } from "./data";

/** Pre-fills the request form (machine, urgency, problem) and jumps to it. */
export default function PresetButton({ preset, label, className = "" }: { preset: Preset; label: string; className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        window.dispatchEvent(new CustomEvent<Preset>(PRESET_EVENT, { detail: preset }));
        document.getElementById("request")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
    >
      {label} <ArrowRight size={17} weight="bold" />
    </button>
  );
}
