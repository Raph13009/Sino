"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { getLenisInstance } from "@/lib/lenis-instance";
import { getSectionSpyMarker, scrollToSection } from "./scrollToSection";

const sections = [
  { id: "opportunity", label: "Bridge" },
  { id: "team", label: "Team" },
  { id: "networks", label: "Network" },
  { id: "proof", label: "Proof" },
  { id: "offer", label: "Offer" },
  { id: "model", label: "Start" },
] as const;

type SectionId = (typeof sections)[number]["id"];

function readActiveSection(): SectionId {
  const marker = getSectionSpyMarker();

  // Prefer the section that currently contains the spy line.
  // Critical for tall sections like Network.
  for (let i = sections.length - 1; i >= 0; i -= 1) {
    const section = sections[i];
    const el = document.getElementById(section.id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.top <= marker && rect.bottom > marker) {
      return section.id;
    }
  }

  let current: SectionId = sections[0].id;
  for (const section of sections) {
    const el = document.getElementById(section.id);
    if (!el) continue;
    if (el.getBoundingClientRect().top <= marker) current = section.id;
  }
  return current;
}

export function XNodeNav() {
  const [active, setActive] = useState<SectionId>(sections[0].id);
  const lockedId = useRef<SectionId | null>(null);
  const unlockTimer = useRef<number | null>(null);

  const goTo = (id: SectionId) => {
    lockedId.current = id;
    setActive(id);
    scrollToSection(id);

    if (unlockTimer.current) window.clearTimeout(unlockTimer.current);
    unlockTimer.current = window.setTimeout(() => {
      lockedId.current = null;
      setActive(readActiveSection());
    }, 1300);
  };

  useEffect(() => {
    const update = () => {
      if (lockedId.current) {
        setActive(lockedId.current);
        return;
      }
      setActive(readActiveSection());
    };

    const onGoto = (event: Event) => {
      const id = (event as CustomEvent<{ id?: SectionId }>).detail?.id;
      if (!id) return;
      lockedId.current = id;
      setActive(id);
      if (unlockTimer.current) window.clearTimeout(unlockTimer.current);
      unlockTimer.current = window.setTimeout(() => {
        lockedId.current = null;
        setActive(readActiveSection());
      }, 1300);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("xnode:goto", onGoto);

    let unsubscribeLenis: (() => void) | undefined = getLenisInstance()?.on("scroll", update);

    const timer = window.setInterval(() => {
      if (unsubscribeLenis) {
        window.clearInterval(timer);
        return;
      }
      const current = getLenisInstance();
      if (current) {
        unsubscribeLenis = current.on("scroll", update);
        window.clearInterval(timer);
        update();
      }
    }, 100);

    window.setTimeout(() => window.clearInterval(timer), 5000);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("xnode:goto", onGoto);
      unsubscribeLenis?.();
      window.clearInterval(timer);
      if (unlockTimer.current) window.clearTimeout(unlockTimer.current);
    };
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 print:hidden sm:px-5">
      <div className="pointer-events-auto mx-auto flex max-w-[1120px] items-center gap-2 rounded-full bg-ink/92 px-3 py-2 text-ivory shadow-[0_10px_30px_rgba(18,20,23,0.18)] backdrop-blur-md sm:px-4">
        <button
          type="button"
          onClick={() => goTo("opportunity")}
          className="shrink-0 rounded-full bg-ivory px-3 py-1.5"
          aria-label="Back to the opening"
        >
          <Image src="/brand/logo-light.webp" alt="" width={400} height={107} priority className="h-5 w-auto" />
        </button>
        <nav aria-label="Presentation sections" className="ml-auto hidden min-w-0 items-center md:flex">
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => goTo(section.id)}
              aria-current={active === section.id ? "true" : undefined}
              className={cn(
                "rounded-full px-2.5 py-1.5 text-[0.75rem] transition-colors sm:px-3",
                active === section.id ? "bg-white/12 text-white" : "text-white/70 hover:text-white",
              )}
            >
              {section.label}
            </button>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => window.print()}
          className="shrink-0 rounded-full bg-ivory px-3 py-1.5 text-[0.75rem] font-medium text-ink"
        >
          Print
        </button>
      </div>
    </header>
  );
}
