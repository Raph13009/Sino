"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Frame, FrameHeader, FramePanel } from "@/components/analytics/kit/Frame";

type Side = {
  title: string | null;
  categoryKey: string | null;
  people: { personId: string; name: string; title: string | null; role: string }[];
  interactions: { id: string; channel: string; direction: string; body: string; occurredAt: string; source: string }[];
};

/** People and hand-logged history on a record opened as an opportunity. Hidden when there is neither. */
export function OpportunitySide({ recordId }: { recordId: string }) {
  const [side, setSide] = useState<Side | null>(null);

  useEffect(() => {
    let live = true;
    void fetch(`/api/crm/records/${recordId}/manual`).then(async (response) => {
      if (!response.ok) return;
      const body = await response.json() as Side;
      if (live) setSide(body);
    }).catch(() => undefined);
    return () => { live = false; };
  }, [recordId]);

  if (!side || (!side.title && side.people.length === 0 && side.interactions.length === 0)) return null;

  return (
    <Frame>
      <FrameHeader title={side.title || "Opportunity"} description={side.categoryKey ? side.categoryKey.replaceAll("_", " ") : "Not in a stage yet"} />
      <FramePanel>
        {side.people.length > 0 && (
          <ul className="space-y-1">
            {side.people.map((person) => (
              <li key={person.personId} className="text-paragraph-sm">
                <Link href={`/leads/people/${person.personId}`} className="text-text-strong-950 hover:underline">{person.name}</Link>
                <span className="text-text-sub-600">{person.role === "primary" ? " · primary" : ""}{person.title ? ` · ${person.title}` : ""}</span>
              </li>
            ))}
          </ul>
        )}
        {side.interactions.length > 0 && (
          <ul className={side.people.length ? "mt-3 space-y-2 border-t border-stroke-soft-200 pt-3" : "space-y-2"}>
            {side.interactions.map((item) => (
              <li key={item.id}>
                <p className="text-label-xs text-text-sub-600">{new Date(item.occurredAt).toLocaleString()} · {item.channel} · {item.direction}</p>
                <p className="whitespace-pre-wrap text-paragraph-sm text-text-strong-950">{item.body}</p>
              </li>
            ))}
          </ul>
        )}
      </FramePanel>
    </Frame>
  );
}
