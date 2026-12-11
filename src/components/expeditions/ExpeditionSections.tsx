import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { getChinaNetworkCopy } from "@/content/china-network";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { MediaImage } from "@/components/ui/MediaImage";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section, SectionHeading } from "@/components/ui/Section";
import {
  expeditionImages,
  getExpeditionCopy,
} from "@/content/expeditions";
import { localePath, type Locale } from "@/i18n/config";

type P = { locale: Locale };

export function ExpeditionHero({
  locale,
  asPage = false,
}: P & { asPage?: boolean }) {
  const c = getExpeditionCopy(locale);
  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden bg-ink text-white-warm">
      <Image
        src={expeditionImages.hero.src}
        alt={c.hero.imageAlt}
        fill
        priority
        quality={85}
        sizes="100vw"
        className="object-cover object-[center_55%]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/50 to-ink/10" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-ink/50" aria-hidden />

      <Container className="relative flex min-h-[100svh] flex-col justify-end pb-14 pt-32 md:pb-20">
        <div className="max-w-[44rem]">
          <p className="eyebrow text-white-warm/90">{c.hero.eyebrow}</p>
          <h1 className="display-hero mt-5 !text-white-warm">
            {asPage ? c.hero.pageTitle : c.hero.title}
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-white-warm/80 md:text-xl">
            {c.hero.subtitle}
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Button
              href={`${localePath(locale, "/learning-expeditions")}#request-design`}
              variant="primaryOnDark"
              data-cta="expedition_hero_design"
            >
              {c.hero.primaryCta}
            </Button>
            <Button
              href={`${localePath(locale, "/learning-expeditions")}#request-itinerary`}
              variant="ghostOnDark"
              data-cta="expedition_hero_itinerary"
            >
              {c.hero.secondaryCta}
            </Button>
          </div>
        </div>
        <ul className="mt-14 flex flex-wrap gap-x-8 gap-y-2 border-t border-white-warm/25 pt-5 md:mt-20">
          {c.hubs.items.map((hub) => (
            <li key={hub.id} className="eyebrow text-white-warm/70">
              {hub.city}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export function ExpeditionIntro({ locale }: P) {
  const c = getExpeditionCopy(locale).intro;
  return (
    <Section className="py-24 md:py-32">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow-accent mb-5">{c.eyebrow}</p>
            <h2 className="display-section">{c.title}</h2>
          </Reveal>
          <Reveal delayMs={100} className="lg:col-span-5 lg:pt-10">
            <p className="text-lg leading-relaxed text-charcoal">{c.body}</p>
            <ul className="mt-8 divide-y divide-border border-y border-border">
              {c.points.map((point) => (
                <li key={point} className="py-4 text-[1.0625rem]">
                  {point}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <Reveal delayMs={150}>
          <MediaImage
            src={expeditionImages.intro.src}
            alt={c.imageAlt}
            width={expeditionImages.intro.width}
            height={expeditionImages.intro.height}
            sizes="(max-width: 1380px) 100vw, 1380px"
            className="mt-16 md:mt-20"
            frameClassName="aspect-[4/1] rounded-card"
          />
        </Reveal>
      </Container>
    </Section>
  );
}

export function ExpeditionOffers({ locale }: P) {
  const c = getExpeditionCopy(locale);
  const base = localePath(locale, "/learning-expeditions");
  const anchors = {
    corporate: "request-design",
    delegations: "request-discuss",
    partnerships: "request-discuss",
  } as const;
  return (
    <Section tone="white" className="py-24 md:py-32">
      <Container>
        <SectionHeading eyebrow={c.offers.eyebrow} title={c.offers.title} />
        <div className="mt-16 grid gap-px overflow-hidden border-y border-border bg-border lg:grid-cols-3">
          {c.offers.items.map((offer, index) => (
            <Reveal key={offer.id} delayMs={index * 80} className="bg-white-warm">
              <article className="flex h-full flex-col p-8 md:p-10">
                <p className="eyebrow-accent">0{index + 1}</p>
                <h3 className="mt-6 text-[1.75rem] leading-[1.1] tracking-[-0.03em]">
                  {offer.title}
                </h3>
                <p className="mt-4 text-sm text-charcoal">
                  <span className="eyebrow mr-2">{c.offers.audienceLabel}</span>
                  {offer.audience}
                </p>
                <p className="mt-6 leading-relaxed text-charcoal">{offer.body}</p>
                <ul className="mt-6 space-y-2 border-t border-border pt-6 text-[0.9375rem]">
                  {offer.points.map((point) => (
                    <li key={point} className="flex gap-3">
                      <span aria-hidden className="mt-[0.6em] h-px w-4 shrink-0 bg-accent" />
                      {point}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-8">
                  <Button
                    href={`${base}#${anchors[offer.id]}`}
                    variant="tertiary"
                    data-cta={`expedition_offer_${offer.id}`}
                  >
                    {c.hero.primaryCta}
                  </Button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}

export function ExpeditionSectors({ locale }: P) {
  const c = getExpeditionCopy(locale).sectors;
  return (
    <Section tone="ink" className="py-24 md:py-32">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <SectionHeading eyebrow={c.eyebrow} title={c.title} description={c.body} light />
          </Reveal>
          <Reveal delayMs={100} className="lg:col-span-7">
            <ul className="divide-y divide-border-dark border-y border-border-dark">
              {c.items.map((item, index) => (
                <li
                  key={item.title}
                  className="grid gap-1 py-5 md:grid-cols-[3rem_14rem_1fr] md:items-baseline md:gap-6"
                >
                  <span className="eyebrow text-white-warm/40">0{index + 1}</span>
                  <span className="text-xl tracking-[-0.02em]">{item.title}</span>
                  <span className="text-white-warm/60">{item.body}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}

export function ExpeditionHubs({ locale }: P) {
  const c = getExpeditionCopy(locale).hubs;
  return (
    <Section className="py-24 md:py-32">
      <Container>
        <SectionHeading eyebrow={c.eyebrow} title={c.title} />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {c.items.map((hub, index) => {
            const img = expeditionImages[hub.id];
            return (
              <Reveal key={hub.id} delayMs={index * 80}>
                <figure className="group relative aspect-[3/4] overflow-hidden rounded-card bg-ink">
                  <Image
                    src={img.src}
                    alt={hub.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/50 to-transparent" aria-hidden />
                  <figcaption className="absolute inset-x-0 bottom-0 p-6 text-white-warm">
                    <p className="text-2xl tracking-[-0.03em]">{hub.city}</p>
                    <p className="mt-2 text-sm leading-relaxed text-white-warm/75">{hub.focus}</p>
                  </figcaption>
                </figure>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-8 max-w-3xl text-sm leading-relaxed text-charcoal">{c.note}</p>
      </Container>
    </Section>
  );
}

export function ExpeditionProcess({ locale }: P) {
  const c = getExpeditionCopy(locale).process;
  return (
    <Section tone="concrete" className="py-24 md:py-32">
      <Container>
        <SectionHeading eyebrow={c.eyebrow} title={c.title} />
        <ol className="mt-16 grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {c.steps.map((step, index) => (
            <Reveal key={step.title} delayMs={index * 80}>
              <li className="border-t border-ink pt-6">
                <p className="text-5xl font-light tracking-[-0.04em] text-accent">0{index + 1}</p>
                <h3 className="mt-6 text-xl tracking-[-0.02em]">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-charcoal">{step.body}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </Container>
    </Section>
  );
}

export function ExpeditionItinerary({ locale }: P) {
  const c = getExpeditionCopy(locale).itinerary;
  const dayText = (n: number) =>
    locale === "zh" ? `第${n}天` : `${c.dayLabel} ${n}`;
  return (
    <Section className="py-24 md:py-32">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <SectionHeading eyebrow={c.eyebrow} title={c.title} />
            <p className="mt-8 max-w-md border-l-2 border-accent pl-4 text-sm leading-relaxed text-charcoal">
              {c.note}
            </p>
          </Reveal>
          <Reveal delayMs={100} className="lg:col-span-7">
            <ol className="divide-y divide-border border-y border-border">
              {c.days.map((day, index) => (
                <li key={day.title} className="grid gap-2 py-6 md:grid-cols-[7rem_1fr] md:gap-8">
                  <span className="eyebrow-accent md:pt-2">{dayText(index + 1)}</span>
                  <div>
                    <h3 className="text-xl tracking-[-0.02em]">{day.title}</h3>
                    <p className="mt-2 leading-relaxed text-charcoal">{day.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}

export function ExpeditionApproach({ locale }: P) {
  const c = getExpeditionCopy(locale).approach;
  return (
    <Section tone="white" className="py-24 md:py-32">
      <Container>
        <SectionHeading eyebrow={c.eyebrow} title={c.title} />
        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {c.items.map((item) => (
            <Reveal key={item.title}>
              <div className="border-t border-ink pt-6">
                <h3 className="text-xl tracking-[-0.02em]">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-charcoal">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}

export function ExpeditionFaq({ locale }: P) {
  const c = getExpeditionCopy(locale).faq;
  return (
    <Section className="py-24 md:py-32">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading eyebrow={c.eyebrow} title={c.title} />
          </div>
          <div className="lg:col-span-8">
            <FaqAccordion items={c.items.map((i) => ({ question: i.q, answer: i.a }))} />
          </div>
        </div>
      </Container>
    </Section>
  );
}

export function ExpeditionPartners({ locale }: P) {
  const c = getChinaNetworkCopy(locale).partners;
  return (
    <Section tone="white" className="py-24 md:py-32">
      <Container>
        <SectionHeading eyebrow={c.eyebrow} title={c.title} />
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-charcoal">{c.body}</p>
        <div className="mt-14 grid gap-10 md:grid-cols-2 md:items-start">
          {c.items.map((item) => (
            <Reveal key={item.name}>
              <article className="border-t border-ink pt-6">
                <p className="eyebrow-accent">{item.places}</p>
                <h3 className="mt-3 text-2xl tracking-[-0.02em]">{item.name}</h3>
                <p className="mt-4 leading-relaxed text-charcoal">{item.body}</p>
                <a
                  href={item.href}
                  className="mt-5 inline-block text-[0.9375rem] text-accent hover:underline"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {item.hrefLabel}
                </a>
              </article>
            </Reveal>
          ))}
          <Reveal>
            <div className="flex justify-start border-t border-transparent pt-6 md:justify-end md:pt-10">
              <a
                href="https://www.taishanxd.cn/europe/"
                className="opacity-80 transition-opacity hover:opacity-100"
                rel="noopener noreferrer"
                target="_blank"
                aria-label="TaishanXD"
              >
                <Image
                  src="/images/china/taishanxd-logo.webp"
                  alt="TaishanXD"
                  width={196}
                  height={51}
                  className="h-auto w-[9.5rem] sm:w-[11rem]"
                />
              </a>
            </div>
          </Reveal>
        </div>
        <div className="mt-10">
          <Button href={localePath(locale, "/our-work")} variant="tertiary">
            {c.workLink}
          </Button>
        </div>
      </Container>
    </Section>
  );
}

export function ExpeditionExamples({ locale }: P) {
  const c = getChinaNetworkCopy(locale).examples;
  return (
    <Section className="py-24 md:py-32">
      <Container>
        <SectionHeading eyebrow={c.eyebrow} title={c.title} />
        <p className="mt-6 max-w-2xl leading-relaxed text-charcoal">{c.note}</p>
        <div className="mt-14 grid gap-10 md:grid-cols-2">
          {c.items.map((item) => (
            <Reveal key={item.title}>
              <article className="border-t border-border pt-6">
                <h3 className="text-xl tracking-[-0.02em]">{item.title}</h3>
                <p className="eyebrow mt-3 text-accent">{item.meta}</p>
                <p className="mt-4 leading-relaxed text-charcoal">{item.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}

export function ExpeditionLegacy({ locale }: P) {
  const c = getExpeditionCopy(locale).legacy;
  return (
    <Section tone="sand" className="py-16 md:py-20">
      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="eyebrow mb-3">{c.eyebrow}</p>
            <h2 className="text-3xl tracking-[-0.03em] md:text-4xl">{c.title}</h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-charcoal">{c.body}</p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <Button href={localePath(locale, "/services")} variant="secondary" data-cta="expedition_legacy">
              {c.cta}
            </Button>
          </div>
        </div>
      </Container>
    </Section>
  );
}
