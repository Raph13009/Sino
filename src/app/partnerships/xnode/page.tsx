import type { Metadata } from "next";
import { XNodePresentation } from "@/components/partnerships/xnode/XNodePresentation";
import { absoluteUrl } from "@/lib/site";

const path = "/partnerships/xnode";
const title = "OPOPA Partners × XNode. Collaboration proposal";
const description =
  "A short proposal for XNode: European business delegations, technology partnerships and local commercial development. December 2026.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noarchive: true,
      nocache: true,
    },
  },
  alternates: {
    canonical: absoluteUrl(path),
  },
  openGraph: {
    title,
    description,
    url: absoluteUrl(path),
    siteName: "OPOPA Partners",
    locale: "en_US",
    type: "website",
  },
};

export default function XNodePartnershipPage() {
  return <XNodePresentation />;
}
