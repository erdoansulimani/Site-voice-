import type { LanguageOption } from "../data/erdoanProfile";

type LangCode = LanguageOption["code"];

interface LocaleResponses {
  bcp47: string;
  greeting: string;
  summary: string;
  vie: string;
  experienceAll: string;
  safesante: string;
  colana: string;
  darty: string;
  education: string;
  skills: string;
  languages: string;
  contact: string;
  fallback: string;
}

const RESPONSES: Record<LangCode, LocaleResponses> = {
  en: {
    bcp47: "en-US",
    greeting:
      "Hello, I am E.D.I.T.H., Erdoan Sulimani's voice assistant. Erdoan is an international business developer with four years of B2B and B2C sales experience, currently completing a Master's in Business Engineering at ESCE Paris, and actively seeking a 6 to 24-month V.I.E assignment abroad.",
    summary:
      "Erdoan Sulimani brings four years of commercial experience across B2B and B2C business development, HubSpot CRM management, negotiation, and KPI tracking. Currently completing his Master's in Business Engineering at ESCE Paris, he is ready to support international growth through a V.I.E mission.",
    vie:
      "Erdoan is available for a 6 to 24-month V.I.E assignment and is fully open to international relocation. He is eager to join a growth-oriented commercial team abroad.",
    experienceAll:
      "Erdoan has held four commercial apprenticeships: Account Manager at Safesanté in Paris managing full contract lifecycles and HubSpot reporting; Business Manager at Colana Energie deploying B2B sales strategy; Assistant Manager at Darty Châtelet Les Halles coaching sales teams; and Sales Advisor at Darty Ormesson-sur-Marne.",
    safesante:
      "At Safesanté in Paris, Erdoan works as an Account Manager, managing client nurturing across the full contract lifecycle, training clients on SafeSanté tools, tracking accounts in HubSpot CRM, and identifying upsell and retention opportunities.",
    colana:
      "At Colana Energie in Paris, Erdoan served as Business Manager, designing and deploying the B2B sales strategy, managing HubSpot CRM and KPIs, monitoring competitors, and representing the company at trade shows.",
    darty:
      "Across three years at Darty, Erdoan progressed from Sales Advisor in Ormesson-sur-Marne to Assistant Manager at Châtelet Les Halles, where he trained sales teams on negotiation, analyzed KPIs, optimized stock, and strengthened customer loyalty.",
    education:
      "Erdoan is currently completing a Master's in Business Engineering at ESCE Paris in Courbevoie. Previously, he earned a Bachelor's in Business Development and a BTS in Operational Commercial Management at PIGIER Paris.",
    skills:
      "His core strengths cover B2B and B2C prospecting, negotiation, sales strategy, client nurturing, KPI monitoring, and HubSpot CRM, alongside Excel, PowerPoint, Canva, and Word.",
    languages:
      "I speak English, French, Spanish, Portuguese, Albanian, and Korean fluently to assist international recruiters. On his CV, Erdoan is bilingual C2 in French and Albanian, and holds a B2 upper-intermediate level in English.",
    contact:
      "You can reach Erdoan directly by email at Erdoan.sulimani94@gmail.com, by phone at +33 6 34 43 81 46, or on LinkedIn at linkedin.com/in/erdoan-sulimani.",
    fallback:
      "Erdoan combines four years of B2B and B2C sales experience, strong HubSpot CRM discipline, and a Master's in Business Engineering at ESCE Paris. Would you like details on his roles at Safesanté, Colana Energie, and Darty, his education, or his V.I.E availability?",
  },
  fr: {
    bcp47: "fr-FR",
    greeting:
      "Bonjour, je suis E.D.I.T.H., l'assistant vocal d'Erdoan Sulimani. Erdoan cumule quatre ans d'expérience en développement commercial B2B et B2C, prépare un Master en Ingénierie d'Affaires à l'ESCE Paris, et recherche une mission V.I.E de 6 à 24 mois à l'international.",
    summary:
      "Erdoan Sulimani est un développeur d'affaires fort de quatre ans d'expérience en prospection, négociation B2B et B2C, gestion de CRM HubSpot et pilotage de KPI. Étudiant en Master à l'ESCE Paris, il souhaite mettre son expertise au service d'une croissance internationale en V.I.E.",
    vie:
      "Erdoan est disponible pour une mission V.I.E de 6 à 24 mois et est totalement mobile pour une expatriation à l'international.",
    experienceAll:
      "Son parcours comprend quatre expériences en alternance : Account Manager chez Safesanté à Paris pour le suivi client et HubSpot, Business Manager chez Colana Energie sur la stratégie commerciale B2B, Assistant Manager chez Darty Châtelet Les Halles, et Conseiller Commercial chez Darty Ormesson-sur-Marne.",
    safesante:
      "Chez Safesanté à Paris, Erdoan est Account Manager : il accompagne les clients sur tout le cycle de vie du contrat, les forme aux outils SafeSanté, pilote le suivi commercial sur HubSpot et identifie les opportunités d'upsell et de rétention.",
    colana:
      "Chez Colana Energie à Paris, en tant que Business Manager, il a conçu et déployé la stratégie commerciale B2B, géré le CRM HubSpot et l'analyse des KPI, mené la veille concurrentielle et représenté l'entreprise sur des salons professionnels.",
    darty:
      "Chez Darty entre 2022 et 2025, Erdoan est passé de Conseiller Commercial à Ormesson-sur-Marne à Assistant Manager à Châtelet Les Halles, où il a formé les équipes aux techniques de négociation, suivi les KPI et optimisé la satisfaction client.",
    education:
      "Erdoan suit actuellement un Master en Ingénierie d'Affaires à l'ESCE Paris à Courbevoie, après avoir obtenu un Bachelor en Business Development et un BTS Management Commercial Opérationnel chez PIGIER Paris.",
    skills:
      "Ses compétences clés incluent la prospection, la négociation B2B et B2C, la stratégie commerciale, le pilotage de KPI, l'accompagnement client et la maîtrise de HubSpot CRM, Excel, PowerPoint, Canva et Word.",
    languages:
      "Pour ma part, je parle couramment anglais, français, espagnol, portugais, albanais et coréen. Sur son CV, Erdoan est bilingue C2 en français et en albanais, avec un niveau B2 en anglais.",
    contact:
      "Vous pouvez contacter Erdoan par e-mail à Erdoan.sulimani94@gmail.com, par téléphone au +33 6 34 43 81 46, ou sur LinkedIn via linkedin.com/in/erdoan-sulimani.",
    fallback:
      "Erdoan associe quatre années d'expérience commerciale B2B et B2C, une solide maîtrise de HubSpot et un Master à l'ESCE Paris. Souhaitez-vous en savoir plus sur ses postes chez Safesanté et Colana Energie, sa formation ou sa disponibilité V.I.E ?",
  },
  es: {
    bcp47: "es-ES",
    greeting:
      "Hola, soy E.D.I.T.H., el asistente de voz de Erdoan Sulimani. Erdoan cuenta con cuatro años de experiencia en desarrollo de negocios B2B y B2C, cursa un Máster en Ingeniería de Negocios en ESCE París y busca una misión V.I.E de 6 a 24 meses en el extranjero.",
    summary:
      "Erdoan Sulimani es un profesional de ventas con cuatro años de trayectoria en prospección, negociación B2B y B2C, gestión de HubSpot CRM y análisis de KPI. Actualmente cursa su Máster en ESCE París y está listo para impulsar el crecimiento internacional en un programa V.I.E.",
    vie:
      "Erdoan está disponible para una asignación V.I.E de 6 a 24 meses y tiene disponibilidad total para reubicación internacional.",
    experienceAll:
      "Su trayectoria incluye cuatro etapas: Account Manager en Safesanté en París gestionando cuentas y HubSpot; Business Manager en Colana Energie desplegando estrategia B2B; Assistant Manager en Darty Châtelet Les Halles formando equipos; y Asesor Comercial en Darty Ormesson-sur-Marne.",
    safesante:
      "En Safesanté en París, Erdoan trabaja como Account Manager, acompañando el ciclo completo del contrato, formando a los clientes, gestionando el seguimiento en HubSpot y detectando oportunidades de crecimiento.",
    colana:
      "En Colana Energie en París, como Business Manager, diseñó y ejecutó la estrategia comercial B2B, gestionó HubSpot y los KPI, realizó vigilancia competitiva y representó a la empresa en ferias.",
    darty:
      "En Darty, Erdoan evolucionó de Asesor Comercial en Ormesson-sur-Marne a Assistant Manager en Châtelet Les Halles, donde entrenó a los equipos de ventas en negociación y analizó los indicadores clave de rendimiento.",
    education:
      "Erdoan cursa actualmente un Máster en Ingeniería de Negocios en ESCE París, tras completar su Grado en Business Development y un BTS en Gestión Comercial Operativa en PIGIER París.",
    skills:
      "Sus competencias abarcan prospección, negociación B2B y B2C, estrategia de ventas, seguimiento de KPI, formación de clientes y dominio de HubSpot CRM, Excel, PowerPoint, Canva y Word.",
    languages:
      "Yo hablo con fluidez inglés, francés, español, portugués, albanés y coreano. En su currículum, Erdoan es bilingüe C2 en francés y albanés, con un nivel B2 intermedio alto en inglés.",
    contact:
      "Puedes contactar con Erdoan por correo en Erdoan.sulimani94@gmail.com, por teléfono al +33 6 34 43 81 46 o en LinkedIn en linkedin.com/in/erdoan-sulimani.",
    fallback:
      "Erdoan combina cuatro años de experiencia comercial B2B y B2C, dominio de HubSpot CRM y un Máster en ESCE París. ¿Deseas detalles sobre su experiencia en Safesanté y Colana Energie, su formación o su disponibilidad V.I.E?",
  },
  pt: {
    bcp47: "pt-PT",
    greeting:
      "Olá, sou E.D.I.T.H., o assistente de voz do Erdoan Sulimani. O Erdoan tem quatro anos de experiência em desenvolvimento de negócios B2B e B2C, está a concluir o Mestrado em Engenharia de Negócios na ESCE Paris e procura uma missão V.I.E de 6 a 24 meses no estrangeiro.",
    summary:
      "Erdoan Sulimani é um profissional comercial com quatro anos de experiência em prospeção, negociação B2B e B2C, gestão de HubSpot CRM e monitorização de KPIs. A concluir o Mestrado na ESCE Paris, procura uma oportunidade V.I.E para apoiar a expansão internacional.",
    vie:
      "O Erdoan está disponível para uma missão V.I.E de 6 a 24 meses, com total abertura para mobilidade e relocalização internacional.",
    experienceAll:
      "O percurso do Erdoan inclui quatro experiências: Account Manager na Safesanté em Paris com foco em ciclo contratual e HubSpot; Business Manager na Colana Energie na estratégia B2B; Assistant Manager na Darty Châtelet Les Halles na formação de equipas; e Sales Advisor na Darty Ormesson-sur-Marne.",
    safesante:
      "Na Safesanté em Paris, o Erdoan atua como Account Manager, acompanhando clientes ao longo de todo o contrato, dando formação nas ferramentas, gerindo o HubSpot e identificando oportunidades de upsell e retenção.",
    colana:
      "Na Colana Energie em Paris, como Business Manager, concebeu e implementou a estratégia de vendas B2B, geriu o CRM HubSpot e KPIs, realizou análise competitiva e representou a empresa em feiras.",
    darty:
      "Na Darty, progrediu de Sales Advisor em Ormesson-sur-Marne para Assistant Manager em Châtelet Les Halles, onde formou equipas em técnicas de negociação, analisou KPIs e otimizou a satisfação dos clientes.",
    education:
      "O Erdoan está a concluir o Mestrado em Business Engineering na ESCE Paris, após ter obtido a Licenciatura em Business Development e o BTS em Gestão Comercial Operacional na PIGIER Paris.",
    skills:
      "As suas competências incluem prospeção, negociação B2B e B2C, estratégia comercial, acompanhamento de KPIs, formação de clientes e domínio de HubSpot CRM, Excel, PowerPoint, Canva e Word.",
    languages:
      "Eu falo fluentemente inglês, francês, espanhol, português, albanês e coreano. No seu currículo, o Erdoan é bilingue C2 em francês e albanês, e tem nível B2 em inglês.",
    contact:
      "Pode contactar o Erdoan através do e-mail Erdoan.sulimani94@gmail.com, pelo telefone +33 6 34 43 81 46 ou no LinkedIn em linkedin.com/in/erdoan-sulimani.",
    fallback:
      "O Erdoan reúne quatro anos de experiência em vendas B2B e B2C, domínio de HubSpot CRM e formação na ESCE Paris. Gostaria de saber mais sobre a sua experiência na Safesanté e Colana Energie, formação ou disponibilidade V.I.E?",
  },
  sq: {
    bcp47: "sq-AL",
    greeting:
      "Përshëndetje, unë jam E.D.I.T.H., asistenti zanor i Erdoan Sulimanit. Erdoani ka katër vite përvojë në zhvillimin e biznesit B2B dhe B2C, po përfundon Masterin në Inxhinieri Biznesi në ESCE Paris dhe kërkon një mision V.I.E 6 deri në 24 muaj jashtë vendit.",
    summary:
      "Erdoan Sulimani është profesionist i shitjeve me katër vite përvojë në prospektim, negocim B2B dhe B2C, menaxhim të HubSpot CRM dhe monitorim të treguesve KPI. Aktualisht po ndjek Masterin në ESCE Paris dhe është gati të mbështesë rritjen ndërkombëtare përmes programit V.I.E.",
    vie:
      "Erdoani është i disponueshëm për një mision V.I.E nga 6 deri në 24 muaj dhe është plotësisht i hapur për zhvendosje ndërkombëtare.",
    experienceAll:
      "Përvoja e tij përfshin katër role: Account Manager te Safesanté në Paris duke menaxhuar klientët dhe HubSpot; Business Manager te Colana Energie në strategjinë B2B; Assistant Manager te Darty Châtelet Les Halles duke trajnuar ekipet; dhe Sales Advisor te Darty Ormesson-sur-Marne.",
    safesante:
      "Te Safesanté në Paris, Erdoani punon si Account Manager, duke mbështetur klientët gjatë gjithë ciklit të kontratës, duke i trajnuar në mjetet SafeSanté, duke drejtuar raportimin në HubSpot dhe duke identifikuar mundësi upsell.",
    colana:
      "Te Colana Energie në Paris, si Business Manager, ai hartoi dhe zbatoi strategjinë e shitjeve B2B, menaxhoi HubSpot CRM dhe treguesit KPI, kreu monitorimin e konkurrencës dhe përfaqësoi kompaninë në panaire.",
    darty:
      "Te Darty, Erdoani u rrit nga Sales Advisor në Ormesson-sur-Marne në Assistant Manager në Châtelet Les Halles, ku trajnoi ekipet e shitjes në negocim dhe analizoi treguesit KPI.",
    education:
      "Erdoani po përfundon Masterin në Inxhinieri Biznesi në ESCE Paris, Courbevoie, pas diplomës Bachelor në Business Development dhe BTS në Menaxhim Komercial Operacional në PIGIER Paris.",
    skills:
      "Aftësitë e tij kryesore përfshijnë prospektimin, negocimin B2B dhe B2C, strategjinë e shitjeve, monitorimin e KPI-ve, trajnimin e klientëve dhe përdorimin e HubSpot CRM, Excel, PowerPoint, Canva dhe Word.",
    languages:
      "Unë flas rrjedhshëm anglisht, frëngjisht, spanjisht, portugalisht, shqip dhe koreanisht. Sipas CV-së së tij, Erdoani është dygjuhësh C2 në frëngjisht dhe shqip, dhe ka nivel B2 në anglisht.",
    contact:
      "Mund ta kontaktoni Erdoanin me email në Erdoan.sulimani94@gmail.com, me telefon në +33 6 34 43 81 46 ose në LinkedIn te linkedin.com/in/erdoan-sulimani.",
    fallback:
      "Erdoani bashkon katër vite përvojë në shitje B2B dhe B2C, njohuri të forta në HubSpot CRM dhe Masterin në ESCE Paris. Dëshironi detaje për rolet te Safesanté dhe Colana Energie, arsimimin apo disponueshmërinë V.I.E?",
  },
  ko: {
    bcp47: "ko-KR",
    greeting:
      "안녕하세요, 저는 에르도안 술리마니의 음성 비서 E.D.I.T.H.입니다. 에르도안은 4년간의 B2B 및 B2C 영업 경력을 보유하고 있으며, 현재 파리 ESCE에서 비즈니스 엔지니어링 석사 과정을 밟고 있고, 6~24개월 해외 V.I.E 파견을 희망하고 있습니다.",
    summary:
      "에르도안 술리마니는 B2B 및 B2C 영업 개발, HubSpot CRM 관리, 협상 및 KPI 분석 분야에서 4년의 실무 경험을 쌓은 비즈니스 개발 전문가입니다. ESCE 파리 석사 과정을 이수 중이며, V.I.E 프로그램을 통해 기업의 글로벌 성장을 지원하고자 합니다.",
    vie:
      "에르도안은 6개월에서 24개월간의 V.I.E 해외 파견이 가능하며, 글로벌 어느 지역으로든 이전할 준비가 되어 있습니다.",
    experienceAll:
      "그는 파리 Safesanté에서 어카운트 매니저로 계약 전 주기와 HubSpot을 관리했고, Colana Energie에서 B2B 영업 전략을 수립했으며, Darty Châtelet Les Halles 부매니저 및 Ormesson-sur-Marne 영업 어드바이저로 팀 코칭과 매출 분석을 수행했습니다.",
    safesante:
      "파리 Safesanté에서 어카운트 매니저로 근무하며 전체 계약 기간 동안 고객을 지원하고, SafeSanté 솔루션 교육을 진행하며, HubSpot CRM 관리와 업셀 및 고객 유지 기회를 발굴하고 있습니다.",
    colana:
      "파리 Colana Energie에서 비즈니스 매니저로 근무하며 B2B 영업 전략을 설계 및 실행하고, HubSpot CRM과 KPI를 분석했으며, 경쟁사 모니터링과 박람회 네트워크 확장을 이끌었습니다.",
    darty:
      "Darty에서는 Ormesson-sur-Marne 영업 어드바이저를 거쳐 Châtelet Les Halles 부매니저로 승진하여 영업팀 협상 교육, KPI 분석, 재고 최적화 및 고객 만족도 향상을 주도했습니다.",
    education:
      "에르도안은 현재 쿠르브부아 ESCE 파리에서 비즈니스 엔지니어링 석사 과정을 밟고 있으며, 앞서 PIGIER 파리에서 비즈니스 개발 학사 및 운영 상업 관리 BTS 과정을 수료했습니다.",
    skills:
      "핵심 역량은 B2B 및 B2C 잠재고객 발굴, 협상, 영업 전략, KPI 모니터링, 고객 교육이며, HubSpot CRM, Excel, PowerPoint, Canva, Word를 능숙하게 다룹니다.",
    languages:
      "저는 영어, 프랑스어, 스페인어, 포르투갈어, 알바니아어, 한국어를 유창하게 구사합니다. 에르도안 본인은 프랑스어 C2 원어민 수준, 알바니아어 C2 원어민 수준, 영어 B2 중상급 역량을 갖추고 있습니다.",
    contact:
      "에르도안에게 이메일 Erdoan.sulimani94@gmail.com, 전화 +33 6 34 43 81 46, 또는 LinkedIn linkedin.com/in/erdoan-sulimani 로 직접 연락하실 수 있습니다.",
    fallback:
      "에르도안은 4년간의 B2B·B2C 영업 경험, HubSpot CRM 전문성, ESCE 파리 비즈니스 엔지니어링 석사 과정을 겸비하고 있습니다. Safesanté 및 Colana Energie 경력, 학력, 또는 V.I.E 파견 가능 기간 중 어떤 내용을 더 들려드릴까요?",
  },
};

export function getBcp47ForLanguage(code: LangCode): string {
  return RESPONSES[code]?.bcp47 ?? "en-US";
}

function detectLanguageFromInput(text: string, currentLang: LangCode): LangCode {
  if (/[\uAC00-\uD7AF]/.test(text)) return "ko";
  if (/[ëçËÇ]|\b(shqip|përshëndetje|çfarë|përvojën|arsimimi|disponueshmëria)\b/i.test(text)) {
    return "sq";
  }
  if (/\b(bonjour|salut|parcours|compétences|disponibilité|expérience|présente)\b/i.test(text)) {
    return "fr";
  }
  if (/\b(hola|experiencia|disponibilidad|reubicación|resumen|cuál|qué)\b/i.test(text)) {
    return "es";
  }
  if (/\b(olá|experiência|disponibilidade|formação|vendas|resuma|qual)\b/i.test(text)) {
    return "pt";
  }
  return currentLang;
}

export function generateStandaloneEdithReply(
  inputText: string,
  selectedLang: LangCode
): { replyText: string; replyLang: LangCode } {
  const lower = inputText.toLowerCase();
  const replyLang = detectLanguageFromInput(inputText, selectedLang);
  const r = RESPONSES[replyLang] ?? RESPONSES.en;

  if (
    /introduce|present|présente|preséntate|apresente|prezantohu|인사|소개해|hello|bonjour|hola|olá|përshëndetje|안녕/i.test(
      lower
    ) &&
    !/colana|safesante|safesanté|darty|esce|pigier|hubspot|contact|email|phone/i.test(
      lower
    )
  ) {
    return { replyText: r.greeting, replyLang };
  }

  if (/safesante|safesanté/i.test(lower)) {
    return { replyText: r.safesante, replyLang };
  }

  if (/colana/i.test(lower)) {
    return { replyText: r.colana, replyLang };
  }

  if (/darty/i.test(lower)) {
    return { replyText: r.darty, replyLang };
  }

  if (
    /v\.?i\.?e|relocat|mobil|availab|disponib|expatri|해외|파견|이동|zhvendos/i.test(
      lower
    )
  ) {
    return { replyText: r.vie, replyLang };
  }

  if (
    /educat|esce|pigier|master|bachelor|bts|degree|diplôme|formation|formação|arsim|학위|학력|학교|파리에서/i.test(
      lower
    )
  ) {
    return { replyText: r.education, replyLang };
  }

  if (
    /hubspot|crm|skill|tool|kpi|compétence|competencia|competência|aftësi|역량|스킬/i.test(
      lower
    )
  ) {
    return { replyText: r.skills, replyLang };
  }

  if (
    /lang|speak|français|french|alban|korean|portugu|spanish|español|gjuh|언어/i.test(
      lower
    )
  ) {
    return { replyText: r.languages, replyLang };
  }

  if (
    /contact|email|mail|phone|téléphone|linkedin|reach|contacter|llamar|연락/i.test(
      lower
    )
  ) {
    return { replyText: r.contact, replyLang };
  }

  if (
    /experi|career|parcours|work|job|role|poste|trajet|përvoj|경력|이력/i.test(
      lower
    )
  ) {
    return { replyText: r.experienceAll, replyLang };
  }

  if (/summar|profil|résum|resum|përmblidh|요약|강점|why/i.test(lower)) {
    return { replyText: r.summary, replyLang };
  }

  return { replyText: r.fallback, replyLang };
}
