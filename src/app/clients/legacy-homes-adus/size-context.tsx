"use client";

import { createContext, useContext, useState } from "react";
import type { SizeKey } from "./data";

/** One chosen size, shared by the hero house, the floor plans, the yard and the form. */
const Ctx = createContext<{ size: SizeKey; setSize: (s: SizeKey) => void }>({ size: "600", setSize: () => {} });

export function SizeProvider({ children }: { children: React.ReactNode }) {
  const [size, setSize] = useState<SizeKey>("600");
  return <Ctx.Provider value={{ size, setSize }}>{children}</Ctx.Provider>;
}
export const useSize = () => useContext(Ctx);
