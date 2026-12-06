import { en, type Dictionary } from "./en";

/**
 * French dictionary. The expedition pages carry full FR copy in
 * `content/expeditions.ts`; legacy pages (services, industries, about…) still
 * fall back to English until translated.
 */
export const fr: Dictionary = {
  ...en,
  brand: {
    ...en.brand,
    description:
      "OPOPA Partners organise des learning expeditions et délégations d'affaires en Chine pour les entreprises européennes.",
  },
  common: {
    ...en.common,
    home: "Accueil",
    primaryCta: "Discuter de votre projet",
    learnMore: "En savoir plus",
    language: "Langue",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    menu: "Menu",
    optional: "facultatif",
    published: "Publié",
    updated: "Mis à jour",
    breadcrumb: "Fil d'Ariane",
    allRightsReserved: "Tous droits réservés.",
    chinaToEurope: "Chine → Europe",
  },
  cookieConsent: {
    title: "Cookies de mesure d'audience",
    description:
      "Nous utilisons Google Analytics uniquement si vous acceptez, pour comprendre quelles pages sont utiles. Aucun contenu de formulaire n'est transmis. Vous pouvez refuser : le site fonctionne de la même façon.",
    accept: "Accepter",
    reject: "Refuser",
    privacyLink: "Politique de confidentialité",
  },
  nav: {
    primary: {
      services: "Services",
      industries: "Secteurs",
      insights: "Insights",
      ourWork: "Références",
      about: "À propos",
      contact: "Contact",
    },
    footer: {
      services: "Services",
      industries: "Secteurs",
      company: "Société",
      connect: "Contact",
      legalNotice: "Mentions légales",
      privacyPolicy: "Confidentialité",
    },
    megaMenu: {
      ...en.nav.megaMenu,
      title: "Services",
      viewAll: "Voir nos services",
      viewAllIndustries: "Voir tous les secteurs",
      groups: {
        access: { label: "Développement commercial en Europe" },
        support: { label: "Appui local en Europe" },
      },
    },
    aria: {
      primary: "Principale",
      mobile: "Mobile",
      servicesMenu: "Menu des services",
      industriesMenu: "Menu des secteurs",
      expandServices: "Déplier les services",
      collapseServices: "Replier les services",
      expandIndustries: "Déplier les secteurs",
      collapseIndustries: "Replier les secteurs",
    },
  },
  cta: {
    eyebrow: "Prochaine étape",
    title: "Prêt à voir l'innovation chinoise de vos propres yeux ?",
    description:
      "Dites-nous vos objectifs, nous esquissons ce que pourrait être une expédition pertinente.",
    label: "Discuter de votre projet",
  },
  home: {
    ...en.home,
    insight: {
      ...en.home.insight,
      eyebrow: "Insights",
      title: "Regards sur la Chine et l'Europe",
      readCta: "Lire l'article",
    },
  },
  contact: {
    ...en.contact,
    meta: {
      title: "Contacter OPOPA Partners",
      description:
        "Échangez avec OPOPA Partners au sujet de learning expeditions, délégations d'affaires et partenariats Europe–Chine.",
    },
    eyebrow: "Contact",
    title: "Discutons de votre projet.",
    description:
      "Décrivez-nous votre projet. Nous revenons vers vous avec la prochaine étape.",
    direct: "Direct",
  },
  form: {
    ...en.form,
    name: "Nom",
    company: "Entreprise",
    workEmail: "Email professionnel",
    country: "Pays",
    industry: "Secteur",
    selectIndustry: "Sélectionner un secteur",
    phoneWeChat: "Téléphone / WeChat",
    message: "Votre projet",
    privacyNote:
      "En envoyant ce formulaire, vous acceptez d'être contacté au sujet de votre demande. Voir notre",
    privacyLink: "politique de confidentialité",
    submit: "Envoyer",
    sending: "Envoi…",
    successEyebrow: "Reçu",
    successTitle: "Merci. Votre message a bien été reçu.",
    successBody: "Nous revenons vers vous rapidement.",
    errors: {
      required: "Ce champ est obligatoire.",
      email: "Veuillez saisir un email professionnel valide.",
      phone: "Veuillez saisir un numéro de téléphone ou un identifiant WeChat valide.",
      generic: "Une erreur est survenue. Veuillez réessayer.",
    },
  },
  notFound: {
    ...en.notFound,
    title: "Page introuvable",
    description: "La page demandée n'existe pas ou a été déplacée.",
    returnHome: "Retour à l'accueil",
    contactOpopa: "Contacter OPOPA",
    orBrowse: "Ou parcourir",
    expertise: "services",
    industries: "secteurs",
    insights: "insights",
  },
  footer: {
    description:
      "OPOPA Partners organise des learning expeditions, innovation tours et délégations d'affaires en Chine pour les entreprises européennes.",
    tagline: "Markets in Sync",
  },
  newsletter: {
    ...en.newsletter,
    eyebrow: "Au-delà des gros titres",
    title: "La Chine va vite. Gardez une longueur d'avance.",
    body: "Recevez nos analyses sur l'innovation chinoise, les technologies émergentes et les opportunités entre la Chine et l'Europe.",
    emailLabel: "Email",
    placeholder: "Votre email",
    submit: "Recevoir les insights",
    submitting: "Inscription…",
    successBody: "Vous êtes inscrit. Nous vous écrirons à chaque nouvel Insight.",
    consent: "Pas de bruit. Seulement des analyses utiles, dans votre boîte mail.",
    privacyLink: "Confidentialité",
    errors: {
      email: "Saisissez une adresse email valide.",
      generic: "Une erreur est survenue. Veuillez réessayer.",
    },
  },
};
