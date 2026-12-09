import type { Metadata } from "next";
import { ExpeditionForm } from "@/components/expeditions/ExpeditionForm";
import {
  ExpeditionApproach,
  ExpeditionFaq,
  ExpeditionHero,
  ExpeditionExamples,
  ExpeditionHubs,
  ExpeditionIntro,
  ExpeditionItinerary,
  ExpeditionLegacy,
  ExpeditionOffers,
  ExpeditionPartners,
  ExpeditionProcess,
  ExpeditionSectors,
} from "@/components/expeditions/ExpeditionSections";
import { JsonLd } from "@/components/seo/JsonLd";
import { expeditionPath, getExpeditionCopy } from "@/content/expeditions";
import { getLocaleFromParams, localePath } from "@/i18n/config";
import { getChinaNetworkCopy } from "@/content/china-network";
import { createMetadata } from "@/lib/seo";
import { absoluteUrl, siteConfig } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = getLocaleFromParams((await params).locale);
  const { meta } = getExpeditionCopy(locale);
  return createMetadata({
    title: meta.title,
    description: meta.description,
    path: expeditionPath,
    locale,
    ogImage: "/images/china/shenzhen-skyline.webp",
  });
}

export default async function LearningExpeditionsPage({ params }: Props) {
  const locale = getLocaleFromParams((await params).locale);
  const c = getExpeditionCopy(locale);
  const examples = getChinaNetworkCopy(locale).examples;
  const url = absoluteUrl(localePath(locale, expeditionPath));

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: c.meta.title,
            description: c.meta.description,
            url,
            serviceType: "Learning expeditions, innovation tours and business delegations in China",
            provider: { "@id": `${siteConfig.url}/#organization` },
            areaServed: ["Shanghai", "Shenzhen", "Beijing", "Hangzhou"].map((name) => ({
              "@type": "City",
              name,
            })),
            audience: { "@type": "BusinessAudience", name: c.offers.items[0].audience },
          },
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: examples.title,
            itemListElement: examples.items.map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: item.title,
              description: `${item.meta}. ${item.body}`,
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: c.faq.items.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a },
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "OPOPA Partners", item: absoluteUrl(localePath(locale, "/")) },
              { "@type": "ListItem", position: 2, name: c.nav, item: url },
            ],
          },
        ]}
      />
      <ExpeditionHero locale={locale} asPage />
      <ExpeditionIntro locale={locale} />
      <ExpeditionOffers locale={locale} />
      <ExpeditionSectors locale={locale} />
      <ExpeditionHubs locale={locale} />
      <ExpeditionPartners locale={locale} />
      <ExpeditionProcess locale={locale} />
      <ExpeditionItinerary locale={locale} />
      <ExpeditionExamples locale={locale} />
      <ExpeditionApproach locale={locale} />
      <ExpeditionFaq locale={locale} />
      <ExpeditionLegacy locale={locale} />
      <ExpeditionForm />
    </>
  );
}
