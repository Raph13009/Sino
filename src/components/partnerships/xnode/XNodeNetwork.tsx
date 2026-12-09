"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import styles from "./presentation.module.css";

const schools = [
  {
    id: "essec",
    short: "ESSEC",
    name: "ESSEC Business School",
    ranking: "Leading French business school. #3 worldwide for SMIB (QS 2026).",
    alumni: "79,000+ alumni · 125+ international chapters",
    industries: ["Finance", "Consulting", "Luxury", "Retail", "Technology"],
    src: "/images/partnerships/xnode/campus-essec.webp",
    alt: "ESSEC campus in Cergy",
  },
  {
    id: "centrale",
    short: "CentraleSupélec",
    name: "CentraleSupélec",
    ranking: "One of France’s leading engineering schools.",
    alumni: "60,000 alumni · around 80 countries",
    industries: ["Robotics", "AI", "Energy", "Aerospace", "Manufacturing"],
    src: "/images/partnerships/xnode/campus-centralesupelec.webp",
    alt: "CentraleSupélec campus at Paris Saclay",
  },
  {
    id: "escp",
    short: "ESCP",
    name: "ESCP Business School",
    ranking: "#5 European business school (FT 2026).",
    alumni: "85,000+ alumni across 193 countries",
    industries: ["International business", "Finance", "Sustainability"],
    src: "/images/partnerships/xnode/campus-escp.webp",
    alt: "ESCP Paris courtyard",
  },
  {
    id: "kedge",
    short: "KEDGE",
    name: "KEDGE Business School",
    ranking: "#32 European business school (FT 2025).",
    alumni: "70,000+ alumni worldwide",
    industries: ["Supply chain", "Procurement", "Logistics", "International trade"],
    src: "/images/partnerships/xnode/campus-kedge.webp",
    alt: "KEDGE Business School campus in Bordeaux",
  },
  {
    id: "herts",
    short: "Hertfordshire",
    name: "University of Hertfordshire",
    ranking: "#37 in the UK (Guardian 2027).",
    alumni: "270,000+ alumni worldwide",
    industries: ["Aerospace", "Automotive", "Engineering", "IT"],
    src: "/images/partnerships/xnode/campus-hertfordshire.webp",
    alt: "University of Hertfordshire de Havilland campus",
  },
  {
    id: "concordia",
    short: "Concordia",
    name: "Concordia University",
    ranking: "#17 in Canada (QS 2027).",
    alumni: "275,000+ alumni worldwide",
    industries: ["Aerospace", "AI", "Software", "Finance"],
    src: "/images/partnerships/xnode/campus-concordia.webp",
    alt: "Concordia University Hall Building in Montreal",
  },
  {
    id: "saclay",
    short: "Paris Saclay",
    name: "Université Paris Saclay",
    ranking: "#1 in France, global Top 20 (Shanghai Ranking 2026).",
    alumni: "Nearly 500,000 potential alumni network members",
    industries: ["Deeptech", "Quantum computing", "AI", "MedTech", "Energy"],
    src: "/images/partnerships/xnode/campus-paris-saclay.webp",
    alt: "Université Paris Saclay Moulon campus",
  },
] as const;

const organisations = [
  {
    id: "50p",
    name: "50 Partners",
    type: "Startup accelerator & investment ecosystem",
    access: "Direct professional relationships",
    opportunities: "Startup introductions, technology partnerships, investor meetings",
    src: "/images/partnerships/xnode/org-50-partners.webp",
    alt: "Station F exterior in Paris",
  },
  {
    id: "everest",
    name: "Everest Startup Studio",
    type: "Startup studio",
    access: "Direct relationship with the founder. Biweekly mentoring of OPOPA.",
    opportunities: "Startup development, entrepreneurial partnerships, joint ventures",
    src: "/images/partnerships/xnode/org-everest.webp",
    alt: "Startup incubator workspace",
  },
  {
    id: "investors",
    name: "Additional investor network",
    type: "Venture capital, private equity & business angels",
    access: "Personal and academic networks",
    opportunities: "Investment opportunities, fundraising introductions, strategic partnerships",
    src: "/images/partnerships/xnode/org-investors.webp",
    alt: "Startup demo day at Station F",
  },
] as const;

export function XNodeNetwork() {
  const [activeSchool, setActiveSchool] = useState<(typeof schools)[number]["id"]>(schools[0].id);
  const [activeOrg, setActiveOrg] = useState<(typeof organisations)[number]["id"] | null>(null);

  const school = schools.find((item) => item.id === activeSchool) ?? schools[0];
  const org = organisations.find((item) => item.id === activeOrg) ?? null;

  return (
    <section id="networks" className={styles.network}>
      <div className="mx-auto max-w-[1120px] px-5 py-14 sm:px-8 md:py-16">
        <div className="grid items-end gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <h2 className="max-w-[18ch] font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.02] tracking-[-0.04em]">
              Europe’s academic and capital networks.
            </h2>
            <p className="mt-4 max-w-[34rem] text-[1.02rem] leading-snug text-charcoal">
              Alumni and professional access used to identify and approach executives, founders, engineers and innovation leaders.
            </p>
          </div>
          <figure className="relative">
            <div className={`${styles.campus} relative aspect-[16/11]`}>
              <Image
                src="/images/partnerships/xnode/station-f.webp"
                alt="A professional conversation at Station F in Paris"
                fill
                sizes="(max-width: 1024px) 100vw, 480px"
                quality={85}
                className="object-cover object-[center_42%]"
              />
            </div>
            <figcaption className="mt-2 text-[0.75rem] text-charcoal">Raphaël at Station F, Paris.</figcaption>
          </figure>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[15rem_1fr]">
          <div role="tablist" aria-label="Institutions" className={styles.schoolRail}>
            {schools.map((item) => {
              const selected = item.id === activeSchool;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveSchool(item.id)}
                  className={cn(
                    "w-full rounded-xl px-3.5 py-2.5 text-left transition-colors",
                    selected ? "bg-accent text-white" : "text-ink hover:bg-accent/10",
                  )}
                >
                  <span className="font-display text-[1.05rem] tracking-[-0.02em]">{item.short}</span>
                  <span
                    className={cn(
                      "mt-0.5 block text-[0.68rem]",
                      selected ? "text-white/75" : "text-charcoal/80",
                    )}
                  >
                    {item.industries[0]}
                  </span>
                </button>
              );
            })}
          </div>

          <div key={school.id} role="tabpanel" className={styles.schoolPanel}>
            <h3 className="font-display text-[clamp(1.7rem,2.8vw,2.35rem)] leading-[1.05] tracking-[-0.035em]">
              {school.name}
            </h3>
            <p className="mt-4 max-w-[36rem] text-[1.05rem] leading-snug">{school.ranking}</p>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div className="border-t border-border pt-4">
                <p className="text-[0.72rem] tracking-[0.08em] text-charcoal uppercase">Alumni network</p>
                <p className="mt-2 text-[0.95rem] leading-snug">{school.alumni}</p>
              </div>
              <div className="border-t border-border pt-4">
                <p className="text-[0.72rem] tracking-[0.08em] text-charcoal uppercase">Key industries</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {school.industries.map((industry) => (
                    <li key={industry} className={styles.chipSoft}>
                      {industry}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <figure className="mt-7 max-w-[22rem]">
              <div className={`${styles.campus} relative aspect-[5/3]`}>
                <Image
                  src={school.src}
                  alt={school.alt}
                  fill
                  sizes="352px"
                  quality={80}
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-2 text-[0.72rem] text-charcoal">{school.name}</figcaption>
            </figure>
          </div>
        </div>

        <p className="mt-5 text-xs text-charcoal">
          Rankings cited from QS, Financial Times, Guardian and Shanghai Ranking. Professional and alumni networks, not formal institutional partnerships. Campus photographs under CC / public domain licences.
        </p>

        <div className="mt-14 border-t border-border pt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="font-display text-[clamp(1.4rem,2.2vw,1.85rem)] tracking-[-0.03em]">
                Innovation & capital networks
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-snug text-charcoal">
                Select a network to see access and opportunities.
              </p>
            </div>
            {!org ? (
              <p className="text-[0.78rem] tracking-[0.06em] text-accent uppercase">Tap a card</p>
            ) : null}
          </div>

          <div className="mt-7 grid gap-4 lg:grid-cols-3">
            {organisations.map((item) => {
              const open = activeOrg === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveOrg(open ? null : item.id)}
                  aria-expanded={open}
                  className={cn(
                    "group overflow-hidden border text-left transition-all duration-200",
                    open
                      ? "border-accent bg-ivory shadow-[0_0_0_1px_rgba(176,30,40,0.35)]"
                      : "border-border bg-white hover:border-accent/50",
                  )}
                >
                  <div className={`${styles.campus} relative aspect-[16/10]`}>
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      quality={80}
                      className={cn(
                        "object-cover transition-transform duration-500",
                        open ? "scale-[1.03]" : "group-hover:scale-[1.03]",
                      )}
                    />
                    <div
                      className={cn(
                        "absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-3 py-2 text-[0.7rem] tracking-[0.08em] uppercase",
                        open ? "bg-accent text-white" : "bg-ink/70 text-white/90",
                      )}
                    >
                      <span>{open ? "Selected" : "Select"}</span>
                      <span aria-hidden>{open ? "×" : "+"}</span>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="font-display text-[1.15rem] leading-tight tracking-[-0.02em]">{item.name}</p>
                    <p className="mt-1.5 text-[0.8rem] leading-snug text-charcoal">{item.type}</p>
                    <div
                      className={cn(
                        "grid transition-[grid-template-rows] duration-300 ease-out",
                        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                      )}
                    >
                      <div className="overflow-hidden">
                        <div className="mt-4 space-y-3 border-t border-border/80 pt-4">
                          <p className="text-[0.82rem] leading-snug">
                            <span className="text-accent">Access. </span>
                            {item.access}
                          </p>
                          <p className="text-[0.82rem] leading-snug">
                            <span className="text-accent">Opportunities. </span>
                            {item.opportunities}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
