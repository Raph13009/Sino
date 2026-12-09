import type { Locale } from "@/i18n/config";

export type ChinaNetworkCopy = {
  partners: {
    eyebrow: string;
    title: string;
    body: string;
    workLink: string;
    items: {
      name: string;
      href: string;
      hrefLabel: string;
      places: string;
      body: string;
    }[];
  };
  examples: {
    eyebrow: string;
    title: string;
    note: string;
    items: {
      title: string;
      meta: string;
      body: string;
    }[];
  };
};

const en: ChinaNetworkCopy = {
  partners: {
    eyebrow: "In China",
    title: "Teams we are working with",
    body: "Programmes are designed with organisations already active in the Chinese innovation ecosystem. The two relationships below shape the expeditions, company visits and technology screens we are building.",
    workLink: "See the current technology screen",
    items: [
      {
        name: "XNode",
        href: "https://thexnode.com/our-services/corporate/",
        hrefLabel: "XNode corporate programmes",
        places: "Shanghai, Shenzhen, Singapore",
        body: "XNode is an open innovation platform with offices in Shanghai (Pudong), Shenzhen and Singapore. Its corporate practice publishes learning expeditions, technology scouting and innovation programmes for international companies. With XNode we are developing tailored expeditions, company identification and matchmaking in Shanghai, including Zhangjiang and Pudong, plus bilingual coordination and debriefs.",
      },
      {
        name: "TaishanXD",
        href: "https://www.taishanxd.cn/europe/",
        hrefLabel: "TaishanXD",
        places: "China technology and industry",
        body: "TaishanXD works in investment, incubation and international business development. Public coverage of the firm goes back to its early-stage investing in Chinese technology companies. With TaishanXD we are screening robotics, industrial automation and intelligent hardware, judging European applications, and shaping sector delegations in both directions.",
      },
    ],
  },
  examples: {
    eyebrow: "Programme formats",
    title: "Expeditions we design",
    note: "Each programme is written for the brief. Hosts are confirmed for that group and those dates.",
    items: [
      {
        title: "Robotics and industrial automation",
        meta: "5–7 days · Shanghai or Shenzhen",
        body: "Factory and lab visits, technology screens and meetings with builders of industrial robots, grippers, inspection systems and automation equipment. Deliverables: a sector briefing, a confirmed visit list, moderated meetings and a written debrief with follow-up options.",
      },
      {
        title: "Retail and digital platforms",
        meta: "4–6 days · Shanghai, Hangzhou or Shenzhen",
        body: "How Chinese retail, platforms and consumer technology are organised, for strategy and innovation teams. Deliverables: a landscape briefing, site visits and a short note on what is transferable to the European business.",
      },
      {
        title: "Energy and electric mobility",
        meta: "5–7 days · Shanghai and one further hub",
        body: "Storage, charging, vehicles and the industrial base around them. Deliverables: a technology map, company visits and a view of European customer, distribution and regulatory questions worth a next step.",
      },
      {
        title: "Chinese technology companies in France",
        meta: "Project length · Paris and relevant hubs",
        body: "A delegation the other way: selected Chinese technology companies meeting French and European counterparts. Deliverables: a target list, introductions where the counterpart accepts, and a commercial follow-up plan.",
      },
    ],
  },
};

const fr: ChinaNetworkCopy = {
  partners: {
    eyebrow: "En Chine",
    title: "Les équipes avec lesquelles nous travaillons",
    body: "Les programmes se construisent avec des organisations déjà actives dans l'écosystème d'innovation chinois. Les deux relations ci-dessous structurent les expéditions, les visites et les analyses technologiques en cours.",
    workLink: "Voir l'analyse technologique en cours",
    items: [
      {
        name: "XNode",
        href: "https://thexnode.com/our-services/corporate/",
        hrefLabel: "Programmes corporate XNode",
        places: "Shanghai, Shenzhen, Singapour",
        body: "XNode est une plateforme d'innovation ouverte, avec des bureaux à Shanghai (Pudong), Shenzhen et Singapour. Sa pratique corporate publie des learning expeditions, du technology scouting et des programmes d'innovation pour les entreprises internationales. Avec XNode, nous préparons des expéditions sur mesure, l'identification d'entreprises et des mises en relation à Shanghai, dont Zhangjiang et Pudong, avec coordination bilingue et débrief.",
      },
      {
        name: "TaishanXD",
        href: "https://www.taishanxd.cn/europe/",
        hrefLabel: "TaishanXD",
        places: "Technologie et industrie en Chine",
        body: "TaishanXD intervient dans l'investissement, l'incubation et le développement international. La couverture publique du cabinet remonte à ses investissements early-stage dans des entreprises technologiques chinoises. Avec TaishanXD, nous analysons la robotique, l'automatisation industrielle et le hardware intelligent, évaluons les applications européennes et préparons des délégations sectorielles dans les deux sens.",
      },
    ],
  },
  examples: {
    eyebrow: "Formats de programme",
    title: "Les expéditions que nous concevons",
    note: "Chaque programme est écrit pour le brief. Les hôtes sont confirmés pour ce groupe et ces dates.",
    items: [
      {
        title: "Robotique et automatisation industrielle",
        meta: "5 à 7 jours · Shanghai ou Shenzhen",
        body: "Visites d'usines et de laboratoires, analyse technologique et rencontres avec des fabricants de robots industriels, préhenseurs, systèmes d'inspection et équipements d'automatisation. Livrables : note de secteur, liste de visites confirmées, réunions animées et débrief écrit avec les suites possibles.",
      },
      {
        title: "Retail et plateformes numériques",
        meta: "4 à 6 jours · Shanghai, Hangzhou ou Shenzhen",
        body: "Organisation du retail, des plateformes et de la technologie grand public en Chine, pour des équipes stratégie et innovation. Livrables : briefing, visites et note courte sur ce qui est transposable à l'activité européenne.",
      },
      {
        title: "Énergie et mobilité électrique",
        meta: "5 à 7 jours · Shanghai et un second hub",
        body: "Stockage, recharge, véhicules et la base industrielle autour. Livrables : cartographie technologique, visites d'entreprises et lecture des questions clients, distribution et réglementation en Europe.",
      },
      {
        title: "Entreprises technologiques chinoises en France",
        meta: "Durée de projet · Paris et hubs concernés",
        body: "La délégation dans l'autre sens : des entreprises technologiques chinoises sélectionnées rencontrent des interlocuteurs français et européens. Livrables : liste de cibles, introductions lorsque l'interlocuteur accepte, et plan de suivi commercial.",
      },
    ],
  },
};

const zh: ChinaNetworkCopy = {
  partners: {
    eyebrow: "在中国",
    title: "我们正在合作的团队",
    body: "项目与已经活跃在中国创新生态中的机构一起设计。下面两段合作关系，决定了我们正在推进的考察、企业拜访与技术筛选。",
    workLink: "查看正在进行的技术筛选",
    items: [
      {
        name: "XNode",
        href: "https://thexnode.com/our-services/corporate/",
        hrefLabel: "XNode 企业项目",
        places: "上海、深圳、新加坡",
        body: "XNode 是开放式创新平台，在上海浦东、深圳和新加坡设有办公室。其企业业务公开提供学习考察、技术搜寻和创新项目。我们与 XNode 一起设计定制考察、企业识别与对接，覆盖上海张江和浦东，并提供双语协调与复盘。",
      },
      {
        name: "TaishanXD",
        href: "https://www.taishanxd.cn/europe/",
        hrefLabel: "TaishanXD",
        places: "中国科技与产业",
        body: "TaishanXD 从事投资、孵化与国际业务拓展。公开报道可以追溯到其对中国科技企业的早期投资。我们与 TaishanXD 一起筛选机器人、工业自动化和智能硬件，判断欧洲应用，并设计双向的行业代表团。",
      },
    ],
  },
  examples: {
    eyebrow: "项目形式",
    title: "我们设计的考察",
    note: "每个项目按具体任务书写。接待方按该团组与日期确认。",
    items: [
      {
        title: "机器人与工业自动化",
        meta: "5 至 7 天 · 上海或深圳",
        body: "工厂与实验室拜访、技术筛选，以及与工业机器人、夹爪、检测系统和自动化设备团队的会议。交付：行业简报、已确认的拜访名单、主持会议和书面复盘，并列出后续选项。",
      },
      {
        title: "零售与数字平台",
        meta: "4 至 6 天 · 上海、杭州或深圳",
        body: "面向战略与创新团队，了解中国零售、平台和消费科技的组织方式。交付：格局简报、实地拜访，以及一份关于哪些做法可以带回欧洲业务的短注。",
      },
      {
        title: "能源与电动出行",
        meta: "5 至 7 天 · 上海及另一枢纽",
        body: "储能、充电、整车及其产业基础。交付：技术地图、企业拜访，以及对欧洲客户、渠道和监管问题的判断。",
      },
      {
        title: "中国科技企业赴法国",
        meta: "按项目 · 巴黎及相关枢纽",
        body: "反向代表团：选定的中国科技企业与法国及欧洲对口方见面。交付：目标名单、对方接受后的引荐，以及商务跟进计划。",
      },
    ],
  },
};

const copy: Record<Locale, ChinaNetworkCopy> = { en, fr, zh };

export function getChinaNetworkCopy(locale: Locale) {
  return copy[locale] ?? en;
}
