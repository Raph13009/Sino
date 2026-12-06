import type { Locale } from "@/i18n/config";

export const expeditionPath = "/learning-expeditions";

export type OfferId = "corporate" | "delegations" | "partnerships";
export type HubId = "shanghai" | "shenzhen" | "beijing" | "hangzhou";

/** Real photographs from Wikimedia Commons (free licences). */
export const expeditionImages = {
  hero: {
    src: "/images/china/shenzhen-skyline.webp",
    width: 2000,
    height: 1125,
  },
  intro: {
    src: "/images/china/shenzhen-tech-park.webp",
    width: 2000,
    height: 1329,
  },
  shanghai: {
    src: "/images/china/shanghai-pudong-night.webp",
    width: 2000,
    height: 1333,
  },
  shenzhen: {
    src: "/images/china/shenzhen-huaqiangbei.webp",
    width: 2000,
    height: 1500,
  },
  beijing: {
    src: "/images/china/beijing-zhongguancun.webp",
    width: 2000,
    height: 1333,
  },
  hangzhou: {
    src: "/images/china/hangzhou-xixi.webp",
    width: 2000,
    height: 1125,
  },
} as const;

export const photoCredits = [
  { place: "Shenzhen", author: "Charlie fong", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Shenzhen_West_at_dust2021.jpg" },
  { place: "Shenzhen High-Tech Park", author: "MNXANL", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:201611_Shenzhen_High-Tech_Park,_Nanshan_District.jpg" },
  { place: "Shanghai", author: "Daniel Lu", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Lujiazui_skyline_across_the_Huangpu_River_at_night_Shanghai_dllu.jpg" },
  { place: "Huaqiangbei", author: "Mx. Granger", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:%E5%8D%8E%E5%BC%BA%E7%94%B5%E5%AD%90%E4%B8%96%E7%95%8C_1.jpg" },
  { place: "Zhongguancun", author: "N509FZ", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Zhongguancun_Science_and_Technology_Trade_Center_(20201130140914).jpg" },
  { place: "Hangzhou", author: "Danielinblue", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:TaobaoCity_Alibaba_Xixi_Park.jpg" },
] as const;

export type ExpeditionCopy = {
  nav: string;
  meta: { title: string; description: string };
  homeMeta: { title: string; description: string };
  hero: {
    eyebrow: string;
    title: string;
    pageTitle: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    imageAlt: string;
  };
  intro: { eyebrow: string; title: string; body: string; points: string[]; imageAlt: string };
  offers: {
    eyebrow: string;
    title: string;
    audienceLabel: string;
    items: { id: OfferId; title: string; audience: string; body: string; points: string[] }[];
  };
  sectors: { eyebrow: string; title: string; body: string; items: { title: string; body: string }[] };
  hubs: {
    eyebrow: string;
    title: string;
    note: string;
    items: { id: HubId; city: string; focus: string; alt: string }[];
  };
  process: { eyebrow: string; title: string; steps: { title: string; body: string }[] };
  itinerary: {
    eyebrow: string;
    title: string;
    note: string;
    dayLabel: string;
    days: { title: string; body: string }[];
  };
  approach: { eyebrow: string; title: string; items: { title: string; body: string }[] };
  legacy: { eyebrow: string; title: string; body: string; cta: string };
  form: {
    eyebrow: string;
    title: string;
    description: string;
    requestLabel: string;
    requests: { design: string; itinerary: string; discuss: string };
    name: string;
    company: string;
    role: string;
    email: string;
    country: string;
    interest: string;
    interestOptions: string[];
    groupSize: string;
    groupOptions: string[];
    timing: string;
    timingOptions: string[];
    message: string;
    messagePlaceholder: string;
    select: string;
    optional: string;
    submit: string;
    sending: string;
    privacyNote: string;
    privacyLink: string;
    successTitle: string;
    successBody: string;
    errors: { required: string; email: string; generic: string };
  };
  faq: { eyebrow: string; title: string; items: { q: string; a: string }[] };
  cta: { eyebrow: string; title: string; description: string; label: string };
  credits: string;
};

const en: ExpeditionCopy = {
  nav: "Learning Expeditions",
  meta: {
    title: "Learning Expeditions in China for European Companies",
    description:
      "Tailor-made learning expeditions, innovation tours and business delegations in Shanghai, Shenzhen, Beijing and Hangzhou for European leaders and innovation teams.",
  },
  homeMeta: {
    title: "OPOPA Partners | Learning Expeditions & Business Delegations in China",
    description:
      "Tailor-made learning expeditions and business delegations connecting European companies with China's leading innovation ecosystems.",
  },
  hero: {
    eyebrow: "Europe × China innovation",
    title: "Explore China's innovation. Build what comes next.",
    pageTitle: "Learning expeditions in China for European leaders",
    subtitle:
      "Tailor-made learning expeditions and business delegations connecting European companies with China's leading innovation ecosystems.",
    primaryCta: "Design your expedition",
    secondaryCta: "Request a sample itinerary",
    imageAlt: "Shenzhen skyline at dusk with the Pearl River Delta urban area in the foreground",
  },
  intro: {
    eyebrow: "Our approach",
    title: "Not a tour. A working programme for decision-makers.",
    body:
      "China sets the pace in many technologies. Reading about it is not the same as seeing how teams build, ship and scale there. We design immersive programmes that put European executives and innovation teams in direct contact with companies, platforms and people shaping that pace, then help turn what they saw into decisions.",
    points: [
      "Built around your strategic questions, not a standard itinerary",
      "Business meetings and site visits, not sightseeing",
      "Structured debriefs so insights become priorities",
    ],
    imageAlt: "Night view of the Shenzhen high-tech district seen from above",
  },
  offers: {
    eyebrow: "What we offer",
    title: "Three ways to engage with China's innovation ecosystem",
    audienceLabel: "For",
    items: [
      {
        id: "corporate",
        title: "Corporate Learning Expeditions",
        audience: "Executive committees, innovation and strategy teams",
        body: "Private immersions designed for one organisation, around its own strategic questions and sectors.",
        points: ["Fully tailor-made programme", "Private meetings and visits, subject to partner availability", "Debrief and opportunity follow-up"],
      },
      {
        id: "delegations",
        title: "Industry & Business Delegations",
        audience: "Clusters, associations, schools and professional networks",
        body: "Group missions for members of a cluster, federation or network, with a shared agenda and individual business meetings.",
        points: ["Collective programme with optional side meetings", "Coordination of logistics and local hosts", "Sector or regional focus"],
      },
      {
        id: "partnerships",
        title: "Technology & Business Partnerships",
        audience: "Companies looking for technologies, suppliers or partners",
        body: "Technology scouting and matchmaking to identify relevant Chinese players, and support to structure first exchanges.",
        points: ["Technology and partner scouting", "Introductions and meeting preparation", "Follow-up on the opportunities that matter"],
      },
    ],
  },
  sectors: {
    eyebrow: "Sectors",
    title: "Where China's innovation is moving fastest",
    body: "Programmes are built around one or two sectors, so every visit serves the same strategic question.",
    items: [
      { title: "Artificial intelligence", body: "Applied AI in industry, services and consumer products." },
      { title: "Robotics & automation", body: "From industrial automation to service and humanoid robotics." },
      { title: "Advanced manufacturing", body: "Smart factories, supply chains and rapid prototyping." },
      { title: "Energy & cleantech", body: "Storage, renewables and energy management." },
      { title: "Mobility", body: "Electric vehicles, batteries and intelligent transport." },
      { title: "Retail & consumer", body: "New retail models, platforms and consumer technology." },
      { title: "Emerging technologies", body: "Frontier fields where new players are appearing." },
    ],
  },
  hubs: {
    eyebrow: "Destinations",
    title: "Four innovation hubs, one programme",
    note: "Destinations and visits depend on your objectives and on the real availability of our local partners. Nothing is promised in advance.",
    items: [
      { id: "shanghai", city: "Shanghai", focus: "International business hub: corporate innovation, finance, life sciences, advanced industry.", alt: "Shanghai Pudong skyline across the Huangpu River at night" },
      { id: "shenzhen", city: "Shenzhen", focus: "Hardware and electronics capital: prototyping, robotics, consumer technology.", alt: "Interior of the Huaqiangbei electronics market in Shenzhen" },
      { id: "beijing", city: "Beijing", focus: "Research and policy centre: universities, AI labs, large technology groups.", alt: "Office buildings in the Zhongguancun technology district, Beijing" },
      { id: "hangzhou", city: "Hangzhou", focus: "Digital economy: platforms, e-commerce, software and new retail.", alt: "Campus buildings in the Xixi area of Hangzhou" },
    ],
  },
  process: {
    eyebrow: "How it works",
    title: "From your objectives to concrete next steps",
    steps: [
      { title: "Define your objectives", body: "We clarify your questions, sectors, group and calendar in a first discussion." },
      { title: "Build the programme", body: "We design the agenda and invite relevant companies, platforms and experts through our local partners." },
      { title: "Visits and professional meetings", body: "On the ground, we host the group and moderate exchanges so time is spent on substance." },
      { title: "Debrief and follow-up", body: "We run a structured debrief and help you follow up on the opportunities that deserve it." },
    ],
  },
  itinerary: {
    eyebrow: "Example programme",
    title: "A 5-day expedition, Shanghai and Shenzhen",
    note: "Illustrative example only. Every programme is customised, and visits depend on partner availability.",
    dayLabel: "Day",
    days: [
      { title: "Shanghai: framing", body: "Arrival, briefing on the Chinese innovation landscape and workshop on the group's objectives." },
      { title: "Shanghai: ecosystem", body: "Meetings with corporate innovation teams, platforms and local investors or incubators." },
      { title: "Transfer to Shenzhen", body: "High-speed rail or flight to Shenzhen, first immersion in the hardware ecosystem." },
      { title: "Shenzhen: making", body: "Visits to technology and manufacturing companies, prototyping and supply-chain players." },
      { title: "Shenzhen: synthesis", body: "Debrief workshop, priorities and next steps, departure." },
    ],
  },
  approach: {
    eyebrow: "Why OPOPA Partners",
    title: "A business and innovation partner, not a travel agency",
    items: [
      { title: "Europe–China perspective", body: "We work from Europe and understand what European leaders need to take away." },
      { title: "Local partners", body: "We build each programme with partners on the ground rather than selling a fixed catalogue." },
      { title: "Honest scoping", body: "We tell you what is realistic for your sector and calendar before you commit." },
    ],
  },
  legacy: {
    eyebrow: "Also at OPOPA",
    title: "Commercial development between Europe and China",
    body: "Beyond expeditions, we continue to support companies in their commercial development between Europe and China, including market access and local support in Europe.",
    cta: "Our business development services",
  },
  form: {
    eyebrow: "Start a conversation",
    title: "Tell us about your project",
    description: "A few lines are enough. We reply with questions and a first outline, not a brochure.",
    requestLabel: "I would like to",
    requests: { design: "Design my expedition", itinerary: "Receive a sample itinerary", discuss: "Discuss my project" },
    name: "Name",
    company: "Company or organisation",
    role: "Role",
    email: "Work email",
    country: "Country",
    interest: "Type of programme",
    interestOptions: ["Corporate learning expedition", "Industry or business delegation", "Technology and business partnership", "Not sure yet"],
    groupSize: "Group size",
    groupOptions: ["1–5", "6–15", "16–30", "30+"],
    timing: "Preferred timing",
    timingOptions: ["Within 3 months", "3–6 months", "6–12 months", "Not defined yet"],
    message: "Objectives and sectors of interest",
    messagePlaceholder: "What do you want to understand or achieve in China?",
    select: "Select",
    optional: "optional",
    submit: "Send request",
    sending: "Sending…",
    privacyNote: "By submitting this form, you agree to be contacted about your request. See our",
    privacyLink: "privacy policy",
    successTitle: "Thank you. Your request has been received.",
    successBody: "We will get back to you shortly to discuss your objectives.",
    errors: { required: "This field is required.", email: "Please enter a valid work email.", generic: "Something went wrong. Please try again." },
  },
  faq: {
    eyebrow: "FAQ",
    title: "Questions about learning expeditions in China",
    items: [
      { q: "What is a learning expedition in China?", a: "A learning expedition is an immersive business programme: executives and innovation teams meet companies, platforms and experts on site to understand how innovation works in China, then analyse what it means for their own strategy." },
      { q: "How is it different from a business trip or a tour?", a: "The agenda is built around your strategic questions. Time is spent in meetings, site visits and structured debriefs. It is not a tourist programme." },
      { q: "Which cities and sectors can be covered?", a: "Shanghai, Shenzhen, Beijing and Hangzhou, across AI, robotics, advanced manufacturing, energy, mobility, retail and emerging technologies. The final scope depends on your objectives and on partner availability." },
      { q: "Can you guarantee meetings with specific Chinese companies?", a: "No. We approach relevant organisations through our local partners and tell you honestly what is realistic. Access to a given company cannot be guaranteed." },
      { q: "How long does a programme last and who is it for?", a: "Most programmes run from 4 to 7 days. They are designed for executives, innovation and strategy teams, clusters, associations and schools." },
      { q: "Do you also organise business delegations for clusters or associations?", a: "Yes. Industry and business delegations follow a shared agenda, with the option of individual meetings for members." },
    ],
  },
  cta: {
    eyebrow: "Next step",
    title: "Ready to see China's innovation first-hand?",
    description: "Tell us your objectives and we will outline what a relevant expedition could look like.",
    label: "Discuss your project",
  },
  credits: "Photographs: Wikimedia Commons contributors",
};

const fr: ExpeditionCopy = {
  nav: "Learning Expeditions",
  meta: {
    title: "Learning expeditions en Chine pour entreprises européennes",
    description:
      "Voyages d'étude, innovation tours et délégations d'affaires sur mesure à Shanghai, Shenzhen, Pékin et Hangzhou pour dirigeants et équipes innovation européens.",
  },
  homeMeta: {
    title: "OPOPA Partners | Learning expeditions et délégations d'affaires en Chine",
    description:
      "Learning expeditions et délégations d'affaires sur mesure, pour relier les entreprises européennes aux grands écosystèmes d'innovation chinois.",
  },
  hero: {
    eyebrow: "Innovation Europe × Chine",
    title: "Explorez l'innovation chinoise. Construisez la suite.",
    pageTitle: "Learning expeditions en Chine pour dirigeants européens",
    subtitle:
      "Learning expeditions et délégations d'affaires sur mesure, qui relient les entreprises européennes aux principaux écosystèmes d'innovation chinois.",
    primaryCta: "Concevoir votre expédition",
    secondaryCta: "Demander un exemple d'itinéraire",
    imageAlt: "Skyline de Shenzhen au crépuscule, avec la zone urbaine du delta de la rivière des Perles",
  },
  intro: {
    eyebrow: "Notre approche",
    title: "Pas un voyage. Un programme de travail pour décideurs.",
    body:
      "La Chine donne le rythme dans de nombreuses technologies. En lire des analyses ne remplace pas de voir comment les équipes y conçoivent, produisent et passent à l'échelle. Nous concevons des programmes immersifs qui mettent dirigeants et équipes innovation européens en contact direct avec les entreprises, plateformes et personnes qui font cette dynamique, puis aident à transformer ce qu'ils ont vu en décisions.",
    points: [
      "Construit autour de vos questions stratégiques, pas d'un itinéraire standard",
      "Rendez-vous professionnels et visites de sites, pas du tourisme",
      "Débriefings structurés pour transformer les observations en priorités",
    ],
    imageAlt: "Vue nocturne du quartier high-tech de Shenzhen vue d'en haut",
  },
  offers: {
    eyebrow: "Nos offres",
    title: "Trois façons de s'engager dans l'écosystème d'innovation chinois",
    audienceLabel: "Pour",
    items: [
      {
        id: "corporate",
        title: "Corporate Learning Expeditions",
        audience: "Comités de direction, équipes innovation et stratégie",
        body: "Immersions privées conçues pour une seule organisation, autour de ses propres enjeux et secteurs.",
        points: ["Programme entièrement sur mesure", "Rencontres et visites privées, selon la disponibilité des partenaires", "Débriefing et suivi des opportunités"],
      },
      {
        id: "delegations",
        title: "Industry & Business Delegations",
        audience: "Clusters, associations, écoles et réseaux professionnels",
        body: "Missions collectives pour les membres d'un cluster, d'une fédération ou d'un réseau, avec un agenda commun et des rendez-vous individuels.",
        points: ["Programme collectif, rendez-vous complémentaires possibles", "Coordination de la logistique et des hôtes locaux", "Focus sectoriel ou régional"],
      },
      {
        id: "partnerships",
        title: "Technology & Business Partnerships",
        audience: "Entreprises à la recherche de technologies, fournisseurs ou partenaires",
        body: "Technology scouting et mise en relation pour identifier les acteurs chinois pertinents, puis structurer les premiers échanges.",
        points: ["Scouting de technologies et de partenaires", "Introductions et préparation des rendez-vous", "Suivi des opportunités qui comptent"],
      },
    ],
  },
  sectors: {
    eyebrow: "Secteurs",
    title: "Là où l'innovation chinoise avance le plus vite",
    body: "Chaque programme se concentre sur un ou deux secteurs, pour que toutes les visites servent la même question stratégique.",
    items: [
      { title: "Intelligence artificielle", body: "IA appliquée à l'industrie, aux services et aux produits grand public." },
      { title: "Robotique et automatisation", body: "De l'automatisation industrielle à la robotique de service et humanoïde." },
      { title: "Industrie avancée", body: "Usines intelligentes, chaînes d'approvisionnement et prototypage rapide." },
      { title: "Énergie et cleantech", body: "Stockage, renouvelables et gestion de l'énergie." },
      { title: "Mobilité", body: "Véhicules électriques, batteries et transport intelligent." },
      { title: "Retail et consommation", body: "Nouveaux modèles de distribution, plateformes et technologies grand public." },
      { title: "Technologies émergentes", body: "Domaines de frontière où de nouveaux acteurs apparaissent." },
    ],
  },
  hubs: {
    eyebrow: "Destinations",
    title: "Quatre pôles d'innovation, un seul programme",
    note: "Les destinations et visites dépendent de vos objectifs et de la disponibilité réelle de nos partenaires locaux. Rien n'est promis à l'avance.",
    items: [
      { id: "shanghai", city: "Shanghai", focus: "Pôle d'affaires international : innovation corporate, finance, sciences de la vie, industrie avancée.", alt: "Skyline de Pudong à Shanghai de nuit, de l'autre côté du Huangpu" },
      { id: "shenzhen", city: "Shenzhen", focus: "Capitale du hardware et de l'électronique : prototypage, robotique, technologies grand public.", alt: "Intérieur du marché électronique de Huaqiangbei à Shenzhen" },
      { id: "beijing", city: "Pékin", focus: "Centre de recherche et de décision : universités, laboratoires d'IA, grands groupes technologiques.", alt: "Immeubles de bureaux du quartier technologique de Zhongguancun, à Pékin" },
      { id: "hangzhou", city: "Hangzhou", focus: "Économie numérique : plateformes, e-commerce, logiciel et nouveau retail.", alt: "Bâtiments d'un campus dans le secteur de Xixi à Hangzhou" },
    ],
  },
  process: {
    eyebrow: "Déroulé",
    title: "De vos objectifs aux prochaines étapes concrètes",
    steps: [
      { title: "Définir vos objectifs", body: "Nous clarifions vos questions, secteurs, groupe et calendrier lors d'un premier échange." },
      { title: "Construire le programme", body: "Nous concevons l'agenda et sollicitons entreprises, plateformes et experts pertinents via nos partenaires locaux." },
      { title: "Visites et rencontres professionnelles", body: "Sur place, nous accueillons le groupe et animons les échanges pour que le temps serve le fond." },
      { title: "Débriefing et suivi", body: "Nous animons un débriefing structuré et vous aidons à suivre les opportunités qui le méritent." },
    ],
  },
  itinerary: {
    eyebrow: "Exemple de programme",
    title: "Une expédition de 5 jours, Shanghai et Shenzhen",
    note: "Exemple purement illustratif. Chaque programme est personnalisé, et les visites dépendent de la disponibilité des partenaires.",
    dayLabel: "Jour",
    days: [
      { title: "Shanghai : cadrage", body: "Arrivée, présentation du paysage d'innovation chinois et atelier sur les objectifs du groupe." },
      { title: "Shanghai : écosystème", body: "Rencontres avec des équipes d'innovation d'entreprises, des plateformes, des investisseurs ou incubateurs locaux." },
      { title: "Transfert vers Shenzhen", body: "TGV chinois ou vol vers Shenzhen, première immersion dans l'écosystème hardware." },
      { title: "Shenzhen : fabriquer", body: "Visites d'entreprises technologiques et industrielles, acteurs du prototypage et de la supply chain." },
      { title: "Shenzhen : synthèse", body: "Atelier de débriefing, priorités et prochaines étapes, départ." },
    ],
  },
  approach: {
    eyebrow: "Pourquoi OPOPA Partners",
    title: "Un partenaire business et innovation, pas une agence de voyages",
    items: [
      { title: "Regard Europe–Chine", body: "Nous travaillons depuis l'Europe et savons ce que les dirigeants européens doivent en retirer." },
      { title: "Partenaires locaux", body: "Chaque programme est construit avec des partenaires sur place, sans catalogue figé." },
      { title: "Cadrage honnête", body: "Nous vous disons ce qui est réaliste pour votre secteur et votre calendrier avant tout engagement." },
    ],
  },
  legacy: {
    eyebrow: "Aussi chez OPOPA",
    title: "Développement commercial entre l'Europe et la Chine",
    body: "Au-delà des expéditions, nous continuons d'accompagner les entreprises dans leur développement commercial entre l'Europe et la Chine : accès au marché et appui local en Europe.",
    cta: "Nos services de développement commercial",
  },
  form: {
    eyebrow: "Démarrer la discussion",
    title: "Parlez-nous de votre projet",
    description: "Quelques lignes suffisent. Nous répondons par des questions et une première esquisse, pas par une brochure.",
    requestLabel: "Je souhaite",
    requests: { design: "Concevoir mon expédition", itinerary: "Recevoir un exemple d'itinéraire", discuss: "Discuter de mon projet" },
    name: "Nom",
    company: "Entreprise ou organisation",
    role: "Fonction",
    email: "Email professionnel",
    country: "Pays",
    interest: "Type de programme",
    interestOptions: ["Learning expedition d'entreprise", "Délégation sectorielle ou d'affaires", "Partenariat technologique et business", "Je ne sais pas encore"],
    groupSize: "Taille du groupe",
    groupOptions: ["1–5", "6–15", "16–30", "30+"],
    timing: "Période souhaitée",
    timingOptions: ["Sous 3 mois", "3–6 mois", "6–12 mois", "Pas encore défini"],
    message: "Objectifs et secteurs d'intérêt",
    messagePlaceholder: "Que souhaitez-vous comprendre ou accomplir en Chine ?",
    select: "Sélectionner",
    optional: "facultatif",
    submit: "Envoyer la demande",
    sending: "Envoi…",
    privacyNote: "En envoyant ce formulaire, vous acceptez d'être contacté au sujet de votre demande. Voir notre",
    privacyLink: "politique de confidentialité",
    successTitle: "Merci. Votre demande a bien été reçue.",
    successBody: "Nous revenons vers vous rapidement pour échanger sur vos objectifs.",
    errors: { required: "Ce champ est obligatoire.", email: "Veuillez saisir un email professionnel valide.", generic: "Une erreur est survenue. Veuillez réessayer." },
  },
  faq: {
    eyebrow: "FAQ",
    title: "Questions sur les learning expeditions en Chine",
    items: [
      { q: "Qu'est-ce qu'une learning expedition en Chine ?", a: "Une learning expedition est un programme business immersif : dirigeants et équipes innovation rencontrent sur place des entreprises, plateformes et experts pour comprendre comment l'innovation fonctionne en Chine, puis analysent ce que cela change pour leur stratégie." },
      { q: "En quoi est-ce différent d'un voyage d'affaires ou d'un circuit ?", a: "L'agenda est construit autour de vos questions stratégiques. Le temps est consacré à des rendez-vous, des visites de sites et des débriefings structurés. Ce n'est pas un programme touristique." },
      { q: "Quelles villes et quels secteurs peuvent être couverts ?", a: "Shanghai, Shenzhen, Pékin et Hangzhou, dans l'IA, la robotique, l'industrie avancée, l'énergie, la mobilité, le retail et les technologies émergentes. Le périmètre final dépend de vos objectifs et de la disponibilité des partenaires." },
      { q: "Pouvez-vous garantir des rendez-vous avec des entreprises chinoises précises ?", a: "Non. Nous sollicitons les organisations pertinentes via nos partenaires locaux et vous disons honnêtement ce qui est réaliste. L'accès à une entreprise donnée ne peut pas être garanti." },
      { q: "Combien de temps dure un programme et à qui s'adresse-t-il ?", a: "La plupart des programmes durent de 4 à 7 jours. Ils s'adressent aux dirigeants, équipes innovation et stratégie, clusters, associations et écoles." },
      { q: "Organisez-vous aussi des délégations d'affaires pour clusters ou associations ?", a: "Oui. Les délégations sectorielles et d'affaires suivent un agenda commun, avec la possibilité de rendez-vous individuels pour les membres." },
    ],
  },
  cta: {
    eyebrow: "Prochaine étape",
    title: "Prêt à voir l'innovation chinoise de vos propres yeux ?",
    description: "Dites-nous vos objectifs, nous esquissons ce que pourrait être une expédition pertinente.",
    label: "Discuter de votre projet",
  },
  credits: "Photographies : contributeurs de Wikimedia Commons",
};

const zh: ExpeditionCopy = {
  nav: "学习考察",
  meta: {
    title: "面向欧洲企业的中国创新学习考察",
    description:
      "为欧洲企业高管与创新团队量身定制上海、深圳、北京、杭州的学习考察、创新之旅与商务代表团。",
  },
  homeMeta: {
    title: "OPOPA Partners | 中国学习考察与商务代表团",
    description: "量身定制的学习考察与商务代表团，连接欧洲企业与中国领先的创新生态。",
  },
  hero: {
    eyebrow: "欧洲 × 中国创新",
    title: "探索中国创新，共建未来。",
    pageTitle: "面向欧洲企业领导者的中国学习考察",
    subtitle: "量身定制的学习考察与商务代表团，连接欧洲企业与中国领先的创新生态。",
    primaryCta: "定制您的考察",
    secondaryCta: "获取行程示例",
    imageAlt: "黄昏时分的深圳天际线与珠三角城区",
  },
  intro: {
    eyebrow: "我们的方式",
    title: "不是旅行，而是为决策者设计的工作行程。",
    body: "中国在许多技术领域引领节奏。阅读报道并不等同于亲眼看到团队如何研发、交付与规模化。我们设计沉浸式行程，让欧洲高管与创新团队直接接触塑造这一节奏的企业、平台与人，并帮助他们把所见转化为决策。",
    points: ["围绕您的战略问题设计，而非标准行程", "商务会面与现场参观，而非观光", "结构化复盘，把洞察转化为优先事项"],
    imageAlt: "俯瞰夜晚的深圳高新区",
  },
  offers: {
    eyebrow: "我们的服务",
    title: "对接中国创新生态的三种方式",
    audienceLabel: "适合",
    items: [
      {
        id: "corporate",
        title: "企业学习考察",
        audience: "高管团队、创新与战略团队",
        body: "为单一机构量身打造的私人沉浸式考察，围绕其自身战略问题与行业展开。",
        points: ["完全定制的行程", "私人会面与参观（视合作伙伴档期而定）", "复盘与机会跟进"],
      },
      {
        id: "delegations",
        title: "行业与商务代表团",
        audience: "产业集群、协会、学校与专业网络",
        body: "面向集群、联合会或网络成员的团体考察，既有共同议程，也有个别商务会面。",
        points: ["集体行程，可增加个别会面", "统筹后勤与当地接待", "聚焦行业或地区"],
      },
      {
        id: "partnerships",
        title: "技术与商业合作",
        audience: "寻找技术、供应商或合作伙伴的企业",
        body: "通过技术搜寻与对接，识别相关的中国企业，并协助搭建首次交流。",
        points: ["技术与合作伙伴搜寻", "引荐与会面准备", "跟进真正重要的机会"],
      },
    ],
  },
  sectors: {
    eyebrow: "行业",
    title: "中国创新推进最快的领域",
    body: "每个行程聚焦一到两个行业，让所有参观服务于同一个战略问题。",
    items: [
      { title: "人工智能", body: "工业、服务与消费产品中的 AI 应用。" },
      { title: "机器人与自动化", body: "从工业自动化到服务机器人与人形机器人。" },
      { title: "先进制造", body: "智能工厂、供应链与快速原型。" },
      { title: "能源与清洁技术", body: "储能、可再生能源与能源管理。" },
      { title: "出行", body: "电动车、电池与智能交通。" },
      { title: "零售与消费", body: "新零售模式、平台与消费科技。" },
      { title: "新兴技术", body: "新玩家不断涌现的前沿领域。" },
    ],
  },
  hubs: {
    eyebrow: "目的地",
    title: "四大创新枢纽，一个完整行程",
    note: "目的地与参观安排取决于您的目标以及当地合作伙伴的实际档期，我们不会预先承诺。",
    items: [
      { id: "shanghai", city: "上海", focus: "国际商务枢纽：企业创新、金融、生命科学、先进产业。", alt: "夜晚黄浦江对岸的上海浦东天际线" },
      { id: "shenzhen", city: "深圳", focus: "硬件与电子之都：原型开发、机器人、消费科技。", alt: "深圳华强北电子市场内景" },
      { id: "beijing", city: "北京", focus: "研究与决策中心：高校、AI 实验室、大型科技集团。", alt: "北京中关村科技园区的办公楼" },
      { id: "hangzhou", city: "杭州", focus: "数字经济：平台、电商、软件与新零售。", alt: "杭州西溪区域的园区建筑" },
    ],
  },
  process: {
    eyebrow: "流程",
    title: "从您的目标到具体的下一步",
    steps: [
      { title: "明确目标", body: "首次沟通中厘清您的问题、行业、团队与时间安排。" },
      { title: "设计行程", body: "设计议程，并通过当地合作伙伴邀请相关企业、平台与专家。" },
      { title: "参观与专业会面", body: "在当地接待团队并主持交流，让时间用在实质内容上。" },
      { title: "复盘与跟进", body: "开展结构化复盘，并协助跟进值得推进的机会。" },
    ],
  },
  itinerary: {
    eyebrow: "行程示例",
    title: "5 天考察：上海与深圳",
    note: "仅为示例。每个行程均为定制，参观安排取决于合作伙伴档期。",
    dayLabel: "第",
    days: [
      { title: "上海：对齐目标", body: "抵达，介绍中国创新格局，并围绕团队目标开展工作坊。" },
      { title: "上海：生态", body: "与企业创新团队、平台以及当地投资人或孵化器会面。" },
      { title: "前往深圳", body: "乘高铁或飞机前往深圳，初步体验硬件生态。" },
      { title: "深圳：制造", body: "参观科技与制造企业，以及原型与供应链参与者。" },
      { title: "深圳：总结", body: "复盘工作坊，确定优先事项与下一步，返程。" },
    ],
  },
  approach: {
    eyebrow: "为什么选择 OPOPA Partners",
    title: "商务与创新合作伙伴，而非旅行社",
    items: [
      { title: "欧中双重视角", body: "我们从欧洲出发，了解欧洲管理者真正需要带走什么。" },
      { title: "本地合作伙伴", body: "每个行程都与当地合作伙伴共同打造，而非销售固定目录。" },
      { title: "坦诚评估", body: "在您做出承诺前，我们会如实告知哪些安排对您的行业与时间而言是现实的。" },
    ],
  },
  legacy: {
    eyebrow: "OPOPA 的其他服务",
    title: "欧洲与中国之间的商业拓展",
    body: "除考察外，我们也继续协助企业开展欧洲与中国之间的商业拓展，包括市场准入与欧洲本地支持。",
    cta: "了解我们的商业拓展服务",
  },
  form: {
    eyebrow: "开始沟通",
    title: "请告诉我们您的项目",
    description: "几行文字即可。我们会回复问题与初步方案，而非宣传册。",
    requestLabel: "我希望",
    requests: { design: "定制我的考察", itinerary: "获取行程示例", discuss: "讨论我的项目" },
    name: "姓名",
    company: "公司或机构",
    role: "职位",
    email: "工作邮箱",
    country: "国家",
    interest: "项目类型",
    interestOptions: ["企业学习考察", "行业或商务代表团", "技术与商业合作", "尚未确定"],
    groupSize: "团队规模",
    groupOptions: ["1–5", "6–15", "16–30", "30+"],
    timing: "期望时间",
    timingOptions: ["3 个月内", "3–6 个月", "6–12 个月", "尚未确定"],
    message: "目标与关注行业",
    messagePlaceholder: "您希望在中国了解或实现什么？",
    select: "请选择",
    optional: "选填",
    submit: "提交需求",
    sending: "发送中…",
    privacyNote: "提交即表示您同意我们就此需求与您联系。请参阅",
    privacyLink: "隐私政策",
    successTitle: "谢谢，我们已收到您的需求。",
    successBody: "我们会尽快与您联系，讨论您的目标。",
    errors: { required: "此项为必填。", email: "请输入有效的工作邮箱。", generic: "出错了，请重试。" },
  },
  faq: {
    eyebrow: "常见问题",
    title: "关于中国学习考察的常见问题",
    items: [
      { q: "什么是中国学习考察？", a: "学习考察是一种沉浸式商务行程：高管与创新团队在当地会见企业、平台与专家，了解中国的创新如何运作，并分析其对自身战略的意义。" },
      { q: "与商务出差或旅游团有何不同？", a: "议程围绕您的战略问题设计，时间用于会面、现场参观与结构化复盘，而不是观光。" },
      { q: "可以覆盖哪些城市和行业？", a: "上海、深圳、北京与杭州，涵盖 AI、机器人、先进制造、能源、出行、零售与新兴技术。最终范围取决于您的目标与合作伙伴档期。" },
      { q: "能否保证与特定中国企业会面？", a: "不能。我们通过当地合作伙伴联系相关机构，并如实告知可行性。无法保证接触某一特定企业。" },
      { q: "行程多长，适合哪些人？", a: "多数行程为 4 至 7 天，适合高管、创新与战略团队、产业集群、协会与学校。" },
      { q: "是否也为集群或协会组织商务代表团？", a: "是的。行业与商务代表团遵循共同议程，并可为成员安排个别会面。" },
    ],
  },
  cta: {
    eyebrow: "下一步",
    title: "准备好亲身感受中国创新了吗？",
    description: "告诉我们您的目标，我们将勾勒一个合适的考察方案。",
    label: "讨论您的项目",
  },
  credits: "照片来源：维基共享资源贡献者",
};

export const expeditionCopy: Record<Locale, ExpeditionCopy> = { en, fr, zh };

export function getExpeditionCopy(locale: Locale): ExpeditionCopy {
  return expeditionCopy[locale];
}
