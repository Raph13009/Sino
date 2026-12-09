"use client";

import { scrollToSection } from "./scrollToSection";

const trail = [
  { id: "team", label: "The team" },
  { id: "networks", label: "The network" },
  { id: "proof", label: "The proof" },
  { id: "offer", label: "The offer" },
  { id: "model", label: "The start" },
] as const;

export function XNodeTrail() {
  return (
    <nav aria-label="The story" className="mt-8 flex flex-wrap gap-2">
      {trail.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => {
            // Dispatch so the header can lock the same target during Lenis scroll.
            window.dispatchEvent(new CustomEvent("xnode:goto", { detail: { id: item.id } }));
            scrollToSection(item.id);
          }}
          className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/90 transition-colors hover:bg-white/10"
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
