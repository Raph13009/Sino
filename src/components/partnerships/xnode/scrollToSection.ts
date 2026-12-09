import { getLenisInstance } from "@/lib/lenis-instance";

const HEADER_OFFSET = 100;

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;

  const lenis = getLenisInstance();
  const scrollY = lenis?.scroll ?? window.scrollY ?? document.documentElement.scrollTop;
  const top = el.getBoundingClientRect().top + scrollY - HEADER_OFFSET;

  if (lenis) {
    lenis.scrollTo(top, { duration: 1.05 });
    return;
  }

  window.scrollTo({ top, behavior: "smooth" });
}

export function getSectionSpyMarker() {
  return HEADER_OFFSET + 24;
}
