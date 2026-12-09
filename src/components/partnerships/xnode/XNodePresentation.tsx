import Image from "next/image";
import { siteConfig } from "@/lib/site";
import { XNodeNav } from "./XNodeNav";
import { XNodeNetwork } from "./XNodeNetwork";
import { XNodeOffer } from "./XNodeOffer";
import { XNodeTrail } from "./XNodeTrail";
import styles from "./presentation.module.css";

const founders = [
  {
    name: "Raphaël Levy",
    place: "Cofounder · Europe",
    cities: ["United States", "United Kingdom", "Canada", "France"],
    languages: "French · English",
    points: [
      {
        before: "Founded ",
        link: { href: "https://www.boostaiconsulting.com/en", label: "BoostAI Consulting" },
        after: " and ran it for two years: digital products, automation and AI.",
      },
      {
        text: "Lived and worked across the United States, the United Kingdom, Canada and France.",
      },
      {
        text: "Leads OPOPA’s European commercial development, client acquisition and innovation partnerships.",
      },
    ],
    src: "/images/team/profile-RL-2026.webp",
    email: siteConfig.founders.raphaelLevy.email,
    linkedIn: siteConfig.founders.raphaelLevy.linkedIn,
  },
  {
    name: "Max Marchesseau Laskar",
    place: "Cofounder · China",
    cities: ["Canada", "France", "Hong Kong", "Mainland China"],
    languages: "French · English · Mandarin",
    points: [
      {
        text: "Industrial sales for a Chinese equipment manufacturer across European markets.",
      },
      {
        text: "Lived in Canada, France, Hong Kong and mainland China.",
      },
      {
        text: "Leads OPOPA’s Chinese business relationships and industrial partnerships.",
      },
    ],
    src: "/images/team/profile-MM-2026.webp",
    email: siteConfig.founders.maxMarchesseauLaskar.email,
    linkedIn: siteConfig.founders.maxMarchesseauLaskar.linkedIn,
  },
] as const;

export function XNodePresentation() {
  return (
    <div className={styles.deck}>
      <XNodeNav />

      <section id="opportunity" className={styles.hero}>
        <div className="max-w-[640px]">
          <p className="text-sm text-white/70">OPOPA Partners × XNode · December 2026</p>
          <h1 className="mt-5 font-display text-[clamp(3rem,6.4vw,5.4rem)] leading-[0.92] tracking-[-0.045em] text-white">
            Your commercial
            <br /> bridge to{" "}
            <span className={`${styles.chip} inline-block rounded-2xl bg-accent px-3 pb-1 text-white`}>
              Europe.
            </span>
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg leading-snug text-white/75">
            Delegations, technology partnerships and on the ground commercial work for XNode.
          </p>
          <XNodeTrail />
        </div>
        <figure className={styles.heroPhoto}>
          <Image
            src="/images/partnerships/xnode/paris-defense.webp"
            alt="La Défense business district in Paris"
            fill
            priority
            sizes="(max-width: 960px) 100vw, 46vw"
            quality={80}
            className="object-cover object-[center_60%]"
          />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pt-10 pb-3 text-[0.68rem] text-white/90">
            La Défense, Paris. Daniel Case, CC BY SA 4.0, via Wikimedia Commons.
          </figcaption>
        </figure>
      </section>

      <section id="team" className={`${styles.band} bg-ink text-ivory`}>
        <div className="mx-auto max-w-[1120px] px-5 py-14 sm:px-8 md:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-[14ch] font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.02] tracking-[-0.04em] text-white">
              Two founders.
              <span className="block text-white/45">One bridge.</span>
            </h2>
            <p className="max-w-[16rem] text-sm leading-snug text-white/55">
              Europe and China, side by side. Complementary paths, one commercial bridge.
            </p>
          </div>

          <div className="mt-10 grid gap-px overflow-hidden bg-white/10 md:grid-cols-2">
            {founders.map((founder) => (
              <article key={founder.name} className="bg-ink p-5 sm:p-7">
                <div className="flex items-start gap-5">
                  <div className={`${styles.portrait} relative h-28 w-24 shrink-0 overflow-hidden bg-concrete sm:h-36 sm:w-28`}>
                    <Image
                      src={founder.src}
                      alt=""
                      fill
                      sizes="140px"
                      quality={80}
                      className="object-cover object-[center_18%]"
                    />
                  </div>
                  <div className="min-w-0 pt-1">
                    <h3 className="font-display text-[1.55rem] leading-none tracking-[-0.03em] text-white sm:text-[1.75rem]">
                      {founder.name}
                    </h3>
                    <p className="mt-2 text-[0.78rem] text-accent">{founder.place}</p>
                    <p className="mt-3 text-[0.72rem] leading-relaxed tracking-[0.04em] text-white/45 uppercase">
                      {founder.cities.join(" · ")}
                    </p>
                    <p className="mt-1 text-[0.72rem] text-white/35">{founder.languages}</p>
                  </div>
                </div>

                <ul className="mt-7 space-y-3 border-t border-white/10 pt-6">
                  {founder.points.map((point) => (
                    <li
                      key={"text" in point ? point.text : point.link.label}
                      className="grid grid-cols-[0.7rem_1fr] gap-3 text-[0.92rem] leading-snug text-white/80"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                      <span>
                        {"text" in point ? (
                          point.text
                        ) : (
                          <>
                            {point.before}
                            <a
                              href={point.link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-white/35 underline-offset-3 transition-colors hover:text-white hover:decoration-white"
                            >
                              {point.link.label}
                            </a>
                            {point.after}
                          </>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>

                <a
                  href={founder.linkedIn}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 inline-flex border border-white/25 px-3 py-1.5 text-[0.72rem] tracking-[0.1em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-ink"
                >
                  LinkedIn
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <XNodeNetwork />

      <section id="proof" className={`${styles.band} bg-ink text-ivory`}>
        <div className="mx-auto max-w-[1120px] px-5 py-14 sm:px-8 md:py-16">
          <h2 className="max-w-[16ch] font-display text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.02] tracking-[-0.04em] text-white">
            From network to business opportunities.
          </h2>
          <p className="mt-4 max-w-[34rem] text-[1.02rem] leading-snug text-white/55">
            How OPOPA turns European access into commercial motion. The same capability we bring to XNode.
          </p>

          <div className="mt-12 space-y-0 divide-y divide-white/10 border-y border-white/10">
            <article className="grid items-start gap-6 py-9 md:grid-cols-[15rem_1fr] md:gap-10">
              <figure>
                <div className={`${styles.campus} relative aspect-[4/5]`}>
                  <Image
                    src="/images/partnerships/xnode/max-chantier.webp"
                    alt="Max on an industrial site during a crane equipment assignment"
                    fill
                    sizes="240px"
                    quality={80}
                    className="object-cover object-[center_20%]"
                  />
                </div>
                <figcaption className="mt-2 text-[0.7rem] text-white/45">
                  Max on site · industrial lifting equipment assignment.
                </figcaption>
              </figure>
              <div>
                <h3 className="font-display text-[clamp(1.45rem,2.2vw,1.85rem)] leading-[1.08] tracking-[-0.03em] text-white">
                  Industrial sales development
                </h3>
                <p className="mt-2 text-[0.8rem] text-accent">Max · Chinese industrial lifting equipment manufacturer</p>
                <p className="mt-4 max-w-[36rem] text-[0.95rem] leading-snug text-white/70">
                  Previous professional experience covering European markets for a Chinese industrial manufacturer.
                </p>
                <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                  {[
                    "3 European markets covered",
                    "46 target accounts approached",
                    "9 commercial conversations opened",
                    "2 active negotiations at assignment end",
                  ].map((item) => (
                    <li key={item} className="grid grid-cols-[0.7rem_1fr] gap-2 text-[0.9rem] leading-snug text-white/85">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>

            <article className="grid items-start gap-6 py-9 md:grid-cols-[1fr_15rem] md:gap-10">
              <div className="md:order-1">
                <h3 className="font-display text-[clamp(1.45rem,2.2vw,1.85rem)] leading-[1.08] tracking-[-0.03em] text-white">
                  Energy storage · French market development
                </h3>
                <p className="mt-2 text-[0.8rem] text-accent">Ongoing · Chinese energy technology manufacturer</p>
                <p className="mt-4 max-w-[36rem] text-[0.95rem] leading-snug text-white/70">
                  Current commercial development work for a Chinese energy technology manufacturer entering France.
                </p>
                <ul className="mt-5 space-y-2">
                  {[
                    "Identification of relevant French industrial and distribution partners",
                    "Sourcing of experienced local commercial specialists",
                    "Development of a proposed local sales representation model",
                  ].map((item) => (
                    <li key={item} className="grid grid-cols-[0.7rem_1fr] gap-2 text-[0.9rem] leading-snug text-white/85">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <figure className="md:order-2">
                <Image
                  src="/images/partnerships/xnode/energy-meeting.webp"
                  alt="Commercial materials from an energy sector business meeting"
                  width={900}
                  height={696}
                  sizes="240px"
                  quality={80}
                  className="h-auto w-full"
                />
                <figcaption className="mt-2 text-[0.7rem] text-white/45">Energy sector business meeting.</figcaption>
              </figure>
            </article>

            <article className="grid items-start gap-6 py-9 md:grid-cols-[15rem_1fr] md:gap-10">
              <figure>
                <div className={`${styles.campus} relative aspect-[5/4]`}>
                  <Image
                    src="/images/partnerships/xnode/tech-for-retail.webp"
                    alt="The OPOPA founders at Tech for Retail in Paris"
                    fill
                    sizes="240px"
                    quality={80}
                    className="object-cover object-[center_42%]"
                  />
                </div>
                <figcaption className="mt-2 text-[0.7rem] text-white/45">Tech for Retail, Paris, 2026.</figcaption>
              </figure>
              <div>
                <h3 className="font-display text-[clamp(1.45rem,2.2vw,1.85rem)] leading-[1.08] tracking-[-0.03em] text-white">
                  Chinese technology scouting
                </h3>
                <p className="mt-2 text-[0.8rem] text-accent">Robotics · industrial automation · intelligent hardware</p>
                <ul className="mt-5 space-y-2">
                  {[
                    "12 Chinese technology companies screened",
                    "6 detailed European market assessments",
                    "Competitors, applications and distribution paths identified",
                  ].map((item) => (
                    <li key={item} className="grid grid-cols-[0.7rem_1fr] gap-2 text-[0.9rem] leading-snug text-white/85">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </div>
        </div>
      </section>

      <XNodeOffer />

      <section id="model" className={`${styles.band} ${styles.break} bg-ink text-ivory`}>
        <div className="mx-auto max-w-[1120px] px-5 py-14 sm:px-8 md:py-16">
          <h2 className="max-w-[16ch] font-display text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.02] tracking-[-0.04em] text-white">
            Each side does what it already does well.
          </h2>

          <div className="mt-10 grid gap-px overflow-hidden bg-white/10 md:grid-cols-2">
            <article className="bg-ink p-5 sm:p-7">
              <h3 className="font-display text-[1.55rem] tracking-[-0.03em] text-white sm:text-[1.75rem]">
                OPOPA · Europe
              </h3>
              <ul className="mt-7 space-y-3 border-t border-white/10 pt-6">
                {[
                  "Find and qualify the customers.",
                  "Open the European networks.",
                  "Run the programme locally.",
                  "Follow up commercially.",
                ].map((item) => (
                  <li key={item} className="grid grid-cols-[0.7rem_1fr] gap-3 text-[0.95rem] leading-snug text-white/80">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
            <article className="bg-ink p-5 sm:p-7">
              <h3 className="font-display text-[1.55rem] tracking-[-0.03em] text-white sm:text-[1.75rem]">
                XNode · China
              </h3>
              <ul className="mt-7 space-y-3 border-t border-white/10 pt-6">
                {[
                  "Identify the technologies and companies.",
                  "Design the programme.",
                  "Make the introductions.",
                  "Deliver it in China.",
                ].map((item) => (
                  <li key={item} className="grid grid-cols-[0.7rem_1fr] gap-3 text-[0.95rem] leading-snug text-white/80">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>

          <p className="mt-8 max-w-xl text-[0.98rem] text-white/55">
            One project at a time. Terms agreed before each assignment.
          </p>

          <ol className="mt-10 grid gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              "Choose the customer segments.",
              "Design a first pilot.",
              "Start the outreach.",
              "Deliver the first project.",
            ].map((step, index) => (
              <li key={step} className="bg-ink p-4 sm:p-5">
                <p className="font-display text-[1.35rem] leading-none tracking-[-0.03em] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <p className="mt-3 text-[0.9rem] leading-snug text-white/85">{step}</p>
              </li>
            ))}
          </ol>

          <div className="mt-14 border-t border-white/10 pt-10">
            <p className="max-w-[14ch] font-display text-[clamp(2.1rem,4vw,3.4rem)] leading-[0.98] tracking-[-0.04em] text-white">
              Let’s build the first programme.
            </p>
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {founders.map((founder) => (
                <div key={founder.email}>
                  <p className="font-display text-xl text-white">{founder.name}</p>
                  <a
                    className="mt-1 block text-sm text-white/80 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
                    href={`mailto:${founder.email}`}
                  >
                    {founder.email}
                  </a>
                  <a
                    className="mt-1 block text-sm text-white/55 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
                    href={founder.linkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LinkedIn
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
