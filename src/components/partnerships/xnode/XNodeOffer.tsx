"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import styles from "./presentation.module.css";

const decisionMakers = [
  {
    organisation: "Exotec",
    name: "Renaud Heitz",
    role: "Cofounder & CTO",
    href: "https://www.linkedin.com/in/renaudheitz",
  },
  {
    organisation: "Savoye",
    name: "Julien Calloud",
    role: "CEO",
    href: "https://www.linkedin.com/in/julien-calloud",
  },
  {
    organisation: "Balyo",
    name: "Camille Morbache",
    role: "Robotics Innovation Director",
    href: "https://www.linkedin.com/in/camille-morbache-1562a2343",
  },
  {
    organisation: "DualSun",
    name: "Laetitia Brottier",
    role: "Cofounder & Innovation Director",
    href: "https://www.linkedin.com/in/laetitia-brottier-8283606",
  },
  {
    organisation: "Kiabi",
    name: "Justine Sanson",
    role: "Innovation & AI",
    href: "https://www.linkedin.com/in/justine-sanson-840105a5",
  },
  {
    organisation: "CARA",
    name: "Thomas Prieur",
    role: "Managing Director",
    href: "https://www.linkedin.com/in/thomas-prieur",
  },
  {
    organisation: "Minalogic",
    name: "Karen Amram",
    role: "CEO",
    href: "https://www.linkedin.com/in/karen-amramhlfchair",
  },
  {
    organisation: "École Polytechnique",
    name: "Carole Ozenne",
    role: "Executive Education Director",
    href: "https://www.linkedin.com/in/carole-ozenne",
  },
] as const;

const segments = [
  { segment: "Industrial companies", examples: "Exotec, Balyo, Savoye", interest: "Robotics and automation" },
  { segment: "Energy companies", examples: "DualSun, PowerUp, Entech", interest: "Energy technologies" },
  { segment: "Retail companies", examples: "Kiabi, Cultura, Boulanger", interest: "Retail innovation" },
  { segment: "Industry clusters", examples: "CARA, Minalogic, EMC2", interest: "Collective delegations" },
  { segment: "Executive education", examples: "ESSEC, CentraleSupélec, Polytechnique", interest: "Immersion programmes" },
] as const;

const offers = [
  {
    id: "delegations",
    direction: "Europe → China",
    title: "Business delegations",
    summary: "Tailored business and innovation trips to China for European executives, companies and schools.",
  },
  {
    id: "partnerships",
    direction: "China → Europe",
    title: "Technology partnerships",
    summary: "A selected Chinese technology, taken through a European commercial path with local specialists.",
  },
] as const;

export function XNodeOffer() {
  const [activeId, setActiveId] = useState<(typeof offers)[number]["id"]>("delegations");
  const active = offers.find((item) => item.id === activeId) ?? offers[0];

  return (
    <section id="offer" className={`${styles.band} ${styles.break} ${styles.offer}`}>
      <div className="mx-auto max-w-[1120px] px-5 py-14 sm:px-8 md:py-16">
        <h2 className="max-w-[14ch] font-display text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.02] tracking-[-0.04em]">
          Two ways to work together.
        </h2>

        <div
          role="tablist"
          aria-label="Ways to work together"
          className="mt-8 grid gap-3 md:grid-cols-2"
        >
          {offers.map((item) => {
            const selected = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(item.id)}
                className={cn(
                  "rounded-xl px-5 py-4 text-left transition-colors",
                  selected ? "bg-accent text-white" : "border border-border bg-white text-ink hover:border-accent/40",
                )}
              >
                <span
                  className={cn(
                    "block text-[0.7rem] tracking-[0.08em] uppercase",
                    selected ? "text-white/75" : "text-charcoal",
                  )}
                >
                  {item.direction}
                </span>
                <span className="mt-1 block font-display text-[1.35rem] tracking-[-0.025em]">{item.title}</span>
                <span className={cn("mt-2 block text-[0.88rem] leading-snug", selected ? "text-white/80" : "text-charcoal")}>
                  {item.summary}
                </span>
              </button>
            );
          })}
        </div>

        <div key={active.id} role="tabpanel" className={`${styles.offerPanel} mt-6`}>
          {active.id === "delegations" ? <DelegationsPanel /> : <PartnershipsPanel />}
        </div>
      </div>
    </section>
  );
}

function DelegationsPanel() {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="font-display text-[clamp(1.7rem,2.8vw,2.35rem)] leading-[1.05] tracking-[-0.035em]">
          Business delegations
        </h3>
        <p className="mt-2 text-[0.9rem] text-accent">Europe → China</p>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {[
            "Visits to technology companies, factories, research centres and innovation hubs",
            "Meetings with founders, executives and industry experts",
            "Technology scouting and commercial partner identification",
            "Targeted B2B meetings based on participants’ objectives",
          ].map((item) => (
            <li key={item} className="grid grid-cols-[0.7rem_1fr] gap-2 text-[0.92rem] leading-snug text-ink/85">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-border pt-6">
        <h4 className="font-display text-[1.2rem] tracking-[-0.02em]">Industrial Robotics & Automation Expedition</h4>
        <p className="mt-2 max-w-[40rem] text-[0.92rem] leading-snug text-charcoal">
          A concrete first programme. 10 to 15 European industrial executives, CTOs and Innovation Directors. Five days in Shanghai and surrounding industrial hubs.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <ul className="space-y-2 text-[0.88rem] leading-snug text-ink/85">
            <li className="grid grid-cols-[0.7rem_1fr] gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
              <span>Potential customers: Exotec, Savoye, Balyo and peers.</span>
            </li>
            <li className="grid grid-cols-[0.7rem_1fr] gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
              <span>Programme: robotics manufacturers, automated factories, R&D centres, startups.</span>
            </li>
            <li className="grid grid-cols-[0.7rem_1fr] gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
              <span>Objectives: discover technologies, identify suppliers, explore partnerships.</span>
            </li>
          </ul>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="border border-border bg-ivory p-4">
              <p className="text-[0.72rem] tracking-[0.08em] text-accent uppercase">OPOPA</p>
              <p className="mt-2 text-[0.88rem] leading-snug">Recruit and qualify European participants. Own the customer relationship.</p>
            </div>
            <div className="border border-border bg-ivory p-4">
              <p className="text-[0.72rem] tracking-[0.08em] text-accent uppercase">XNode</p>
              <p className="mt-2 text-[0.88rem] leading-snug">Identify Chinese hosts, design the programme and run local delivery.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-6">
        <h4 className="font-display text-[1.15rem] tracking-[-0.02em]">Target customer segments</h4>
        <div className="mt-4 overflow-x-auto">
          <table className={`${styles.sheet} w-full min-w-[34rem] text-left`}>
            <thead>
              <tr className="border-b border-border text-[0.68rem] tracking-[0.08em] text-charcoal uppercase">
                <th className="py-2 pr-4 font-medium">Segment</th>
                <th className="py-2 pr-4 font-medium">Examples</th>
                <th className="py-2 font-medium">Main interest</th>
              </tr>
            </thead>
            <tbody>
              {segments.map((row) => (
                <tr key={row.segment} className="border-b border-border/70 align-top last:border-b-0">
                  <td className="py-2.5 pr-4 text-[0.88rem] font-medium">{row.segment}</td>
                  <td className="py-2.5 pr-4 text-[0.84rem] leading-snug text-charcoal">{row.examples}</td>
                  <td className="py-2.5 text-[0.84rem] leading-snug text-charcoal">{row.interest}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <DecisionMakerBlock />
    </div>
  );
}

function PartnershipsPanel() {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="font-display text-[clamp(1.7rem,2.8vw,2.35rem)] leading-[1.05] tracking-[-0.035em]">
          Technology partnerships
        </h3>
        <p className="mt-2 text-[0.9rem] text-accent">China → Europe</p>
        <p className="mt-4 max-w-[40rem] text-[1.05rem] leading-snug text-ink/85">
          Select one Chinese technology. Qualify the European opportunity. Open the right commercial path with local specialists and decision-makers already mapped by OPOPA.
        </p>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {[
            "Market, competitor and channel assessment in Europe",
            "Introduction to relevant industrial and distribution partners",
            "Local commercial specialists for execution",
            "Example path: cleaning robotics for facility operators",
          ].map((item) => (
            <li key={item} className="grid grid-cols-[0.7rem_1fr] gap-2 text-[0.92rem] leading-snug text-ink/85">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-border pt-6">
        <h4 className="font-display text-[1.15rem] tracking-[-0.02em]">Specialists already identified</h4>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="border border-border bg-ivory p-4">
            <p className="font-display text-[1.05rem] tracking-[-0.02em]">Alexandre Hélart</p>
            <p className="mt-2 text-[0.88rem] leading-snug text-charcoal">
              15 years of B2B sales. Industrial prospecting, robotics and IoT.
            </p>
          </div>
          <div className="border border-border bg-ivory p-4">
            <p className="font-display text-[1.05rem] tracking-[-0.02em]">Ivan Zakharko</p>
            <p className="mt-2 text-[0.88rem] leading-snug text-charcoal">
              European legal and regulatory expertise. Product compliance, distribution contracts and China to EU data flows. Ready to collaborate with OPOPA.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
        <div className="border border-border bg-ivory p-4">
          <p className="text-[0.72rem] tracking-[0.08em] text-accent uppercase">OPOPA</p>
          <p className="mt-2 text-[0.88rem] leading-snug">
            Qualify the European market, open the network and run commercial development on the ground.
          </p>
        </div>
        <div className="border border-border bg-ivory p-4">
          <p className="text-[0.72rem] tracking-[0.08em] text-accent uppercase">XNode</p>
          <p className="mt-2 text-[0.88rem] leading-snug">
            Source the Chinese technology, frame the partnership and support the China side of the relationship.
          </p>
        </div>
      </div>

      <DecisionMakerBlock />
    </div>
  );
}

function DecisionMakerBlock() {
  return (
    <div className="border-t border-border pt-6">
      <h4 className="font-display text-[1.15rem] tracking-[-0.02em]">Decision-makers already identified</h4>
      <p className="mt-2 max-w-[40rem] text-[0.84rem] leading-snug text-charcoal">
        Recorded in OPOPA’s prospecting database and invited on LinkedIn. Potential customers or partners. Not confirmed relationships.
      </p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {decisionMakers.map((person) => (
          <li key={person.href} className="border border-border/80 bg-white px-3 py-2.5">
            <a
              href={person.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium tracking-[-0.01em] underline decoration-sand underline-offset-3 transition-colors hover:text-accent"
            >
              {person.name}
            </a>
            <p className="mt-0.5 text-[0.8rem] leading-snug text-charcoal">
              {person.organisation} · {person.role}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
