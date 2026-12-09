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
      "OPOPA Partners relie les entreprises européennes et chinoises par des learning expeditions, des partenariats technologiques et le développement commercial international.",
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
    title: "Prêt à cadrer une délégation ou un mandat européen ?",
    description:
      "Dites-nous la décision à prendre. Nous répondons avec la prochaine étape.",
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
      "Lancez une learning expedition en Chine, une délégation, une analyse technologique ou un développement commercial en Europe.",
    },
    eyebrow: "Contact",
    title: "Discutons du projet.",
    description:
      "Une délégation vers la Chine, une délégation chinoise vers l'Europe, une analyse technologique ou un développement commercial en Europe. Dites-nous la décision à prendre.",
    direct: "Direct",
  },
  form: {
    ...en.form,
    projectType: "Projet",
    selectProject: "Choisir un projet",
    projectOptions: [
      "Délégation vers la Chine",
      "Délégation vers l'Europe",
      "Technology scouting",
      "Partenariat industriel ou commercial",
      "Développement commercial en Europe",
      "Autre",
    ],
    industryOptions: [
      "Robotique et automatisation industrielle",
      "Industrie avancée",
      "Intelligence artificielle et hardware intelligent",
      "Stockage d'énergie et cleantech",
      "Mobilité électrique et infrastructures",
      "Technologie retail",
      "Équipements industriels",
      "Autre",
    ],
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
    successBody: "Nous répondons avec la prochaine étape.",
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
      "OPOPA Partners relie les entreprises européennes et chinoises par des learning expeditions, des partenariats technologiques et le développement commercial international.",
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
  servicesPage: {
    ...en.servicesPage,
    meta: {
      title: "Développement commercial en Europe | OPOPA Partners",
      description:
        "Évaluation de marché, représentation commerciale, recherche de distributeurs et coordination de spécialistes en Europe, y compris le suivi après une délégation en Chine.",
    },
    eyebrow: "Europe",
    title: "Développement commercial en Europe",
    description:
      "Lorsqu'une délégation ou une analyse technologique appelle une suite commerciale, le travail couvre l'évaluation de marché, l'identification de clients et de distributeurs, la représentation locale et la coordination de spécialistes.",
  },
  about: {
    ...en.about,
    meta: {
      title: "À propos d'OPOPA Partners | Chine et Europe",
      description:
        "OPOPA Partners relie les entreprises européennes et chinoises par des learning expeditions, des partenariats technologiques et le développement commercial international. Les fondateurs travaillent entre la France et la Chine.",
    },
    title: "Construit entre la France et la Chine.",
    lead: "OPOPA Partners relie les entreprises européennes et chinoises par des learning expeditions, des partenariats technologiques et le développement commercial international.",
    caption: "France et Chine",
    why: {
      ...en.about.why,
      title: "Une équipe entre la France et la Chine.",
      paragraphs: [
        "Les learning expeditions et les délégations d'affaires sont le travail principal : recherche sectorielle, visites d'entreprises, technology scouting et mises en relation en Chine, ainsi que des délégations chinoises vers la France et l'Europe. Une délégation peut déboucher plus tard sur un mandat commercial européen, cadré à part.",
        "En Chine, nous travaillons avec XNode, plateforme d'innovation ouverte à Shanghai, Shenzhen et Singapour, sur la conception d'expéditions, l'identification d'entreprises et les mises en relation. Nous travaillons avec TaishanXD, cabinet d'investissement et d'incubation, sur la robotique, l'automatisation industrielle et la lecture européenne de technologies chinoises sélectionnées.",
        "Les réseaux académiques des fondateurs comprennent l'ESSEC, CentraleSupélec, l'ESCP, KEDGE et Paris-Saclay. Ils connaissent les incubateurs autour d'eux, dont ESSEC Ventures, Station F et 21st by CentraleSupélec. OPOPA Partners fait partie de l'incubateur ESSEC Ventures. Le travail juridique et réglementaire est coordonné avec des spécialistes externes. Le programme professionnel est cadré à part des vols, hôtels, visas et assurance.",
      ],
    },
    bridge: {
      ...en.about.bridge,
      title: "À quoi ressemble le travail.",
      paragraphs: [
        "Un groupe européen se rend en Chine pour comprendre un secteur et rencontrer les entreprises utiles à son brief. Une entreprise technologique chinoise vient dans l'autre sens, rencontrer des clients, distributeurs et partenaires industriels en France et en Europe.",
        "Le développement commercial en Europe couvre l'évaluation de marché, l'identification de clients et de distributeurs, la représentation locale et la coordination de spécialistes indépendants.",
      ],
      points: [
        {
          title: "Learning expeditions et délégations",
          body: "Programmes à Shanghai, Shenzhen, Pékin et Hangzhou, et délégations chinoises vers la France et l'Europe.",
        },
        {
          title: "Technology scouting",
          body: "Identification d'entreprises, visites et note écrite sur les applications européennes, avec les équipes avec lesquelles nous travaillons en Chine.",
        },
        {
          title: "Développement commercial en Europe",
          body: "Évaluation, activation et suivi, cadrés à part lorsqu'une délégation a besoin d'une suite commerciale.",
        },
      ],
    },
    founders: {
      ...en.about.founders,
      description:
        "Raphael Levy conduit le versant européen depuis la France. Max Marchesseau Laskar conduit le versant Chine.",
      selectedWork: {
        ...en.about.founders.selectedWork,
        body: "L'analyse technologique avec TaishanXD, et un travail commercial antérieur en Europe.",
      },
      items: [
        {
          ...en.about.founders.items[0],
          bio: [
            "Cofondateur, Asie. Il a vécu et travaillé en Chine. Il conduit les relations chinoises, les opportunités industrielles et la coordination locale.",
            "Son parcours comprend la vente industrielle pour un fabricant chinois à Suzhou, et des études à l'ESCP en soutenabilité et entrepreneuriat.",
          ],
        },
        {
          ...en.about.founders.items[1],
          bio: [
            "Cofondateur, Europe, basé en France. Il conduit le développement commercial européen, l'acquisition, le technology scouting, les rendez-vous et les coopérations.",
            "KEDGE, ESSEC et CentraleSupélec. BoostAI, sa pratique digitale distincte, couvre les applications web, l'automatisation et les intégrations d'IA.",
          ],
        },
      ],
    },
  },
  ourWork: {
    ...en.ourWork,
    meta: {
      title: "Nos travaux | Analyse technologique et expérience commerciale | OPOPA",
      description:
        "Une analyse de robotique et de technologies industrielles avec TaishanXD, et un travail commercial européen antérieur pour un fabricant chinois d'équipements de levage.",
    },
    headline: "Recherche et expérience commerciale.",
    subtitle:
      "Une analyse technologique en cours avec TaishanXD, un travail industriel antérieur en Europe, et une livraison digitale distincte.",
    research: {
      eyebrow: "Recherche en cours",
      title: "Robotique et technologies industrielles chinoises",
      body: "Avec TaishanXD, nous avons passé en revue 12 entreprises technologiques chinoises et approfondi six d'entre elles, présentées lors d'une réunion de travail le 9 décembre 2026. Les technologies comprenaient des robots d'inspection et de nettoyage de coques, des mains dextres, des robots de nettoyage de façades, la recharge automatisée de véhicules électriques, des préhenseurs industriels et des systèmes de nettoyage intelligent. Cette revue citait notamment SEAHI Robotics, Linkerbot, Wisson Robotics et Jodell Robotics. Le travail couvrait le potentiel européen, la concurrence, la maturité produit, les questions réglementaires, les segments clients et la distribution. Ces entreprises illustrent la recherche. Elles ne sont pas des mandats de représentation.",
      points: [
        "12 entreprises examinées, 6 étudiées plus en détail",
        "Applications européennes, concurrence, clients et distribution",
        "Une base pour des délégations sectorielles et des mandats commerciaux ultérieurs",
      ],
    },
    industrial: {
      ...en.ourWork.industrial,
      title: "Développement commercial européen pour un fabricant chinois d'équipements de levage",
      category: "Équipements industriels / développement commercial",
      geography: "Trois marchés européens, dont la Belgique et l'Espagne",
      client: "Fabricant chinois d'équipements de levage industriels",
      context: [
        "Avant OPOPA, Max Marchesseau Laskar a passé trois mois sur le développement commercial européen d'un fabricant chinois d'équipements de levage industriels.",
        "Le travail portait sur l'identification de clients et de projets industriels, la compréhension de leurs besoins d'équipement et l'ouverture d'opportunités commerciales.",
      ],
      outcome:
        "Sur trois marchés européens, il a travaillé 46 comptes cibles, ouvert 9 conversations commerciales et accompagné 2 négociations encore ouvertes à la fin de la période. Le travail comprenait des évaluations techniques sur site avec les équipes d'ingénierie.",
    },
    digital: {
      ...en.ourWork.digital,
      framing:
        "Travail digital distinct de Raphael Levy, via BoostAI : applications web, automatisation et intégrations d'IA.",
    },
  },
};
