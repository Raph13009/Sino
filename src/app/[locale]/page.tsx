import type { Metadata } from "next";
import { ExpeditionForm } from "@/components/expeditions/ExpeditionForm";
import {
  ExpeditionHero,
  ExpeditionHubs,
  ExpeditionIntro,
  ExpeditionItinerary,
  ExpeditionLegacy,
  ExpeditionOffers,
  ExpeditionPartners,
  ExpeditionProcess,
  ExpeditionSectors,
} from "@/components/expeditions/ExpeditionSections";
import { HomeInsight } from "@/components/home/HomeInsight";
import { getExpeditionCopy } from "@/content/expeditions";
import { getDictionary } from "@/content/locales";
import { getLocaleFromParams } from "@/i18n/config";
import { createMetadata, websiteJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

type Props = {
  params: Promise<{ locale: string }>;
};

export const revalidate = 180;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale = getLocaleFromParams(localeParam);
  const { homeMeta } = getExpeditionCopy(locale);
  return createMetadata({
    title: homeMeta.title,
    description: homeMeta.description,
    path: "/",
    locale,
  });
}

export default async function HomePage({ params }: Props) {
  const { locale: localeParam } = await params;
  const locale = getLocaleFromParams(localeParam);
  const dict = getDictionary(locale);

  return (
    <>
      <JsonLd data={websiteJsonLd(locale)} />
      <ExpeditionHero locale={locale} />
      <ExpeditionIntro locale={locale} />
      <ExpeditionOffers locale={locale} />
      <ExpeditionSectors locale={locale} />
      <ExpeditionHubs locale={locale} />
      <ExpeditionPartners locale={locale} />
      <ExpeditionProcess locale={locale} />
      <ExpeditionItinerary locale={locale} />
      <ExpeditionLegacy locale={locale} />
      <HomeInsight locale={locale} dict={dict} />
      <ExpeditionForm />
    </>
  );
}
