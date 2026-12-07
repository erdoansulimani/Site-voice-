export interface LanguageOption {
  code: "en" | "fr" | "es" | "pt" | "sq" | "ko";
  label: string;
  nativeLabel: string;
  greetingPrompt: string;
  samplePrompts: string[];
}

export const VOICE_LANGUAGES: LanguageOption[] = [
  {
    code: "en",
    label: "English",
    nativeLabel: "English",
    greetingPrompt:
      "Introduce yourself briefly as E.D.I.T.H., Erdoan's assistant, and summarize why Erdoan is a strong V.I.E candidate.",
    samplePrompts: [
      "Summarize Erdoan's B2B sales & HubSpot experience",
      "Tell me about his V.I.E availability and mobility",
      "What did he achieve at Colana Energie and Safesanté?",
    ],
  },
  {
    code: "fr",
    label: "French",
    nativeLabel: "Français",
    greetingPrompt:
      "Présente-toi brièvement en français comme E.D.I.T.H., l'assistant d'Erdoan, et résume son profil pour un V.I.E.",
    samplePrompts: [
      "Présente le parcours commercial B2B d'Erdoan",
      "Quelles sont ses compétences sur HubSpot et les KPI ?",
      "Quelle est sa disponibilité pour un V.I.E ?",
    ],
  },
  {
    code: "es",
    label: "Spanish",
    nativeLabel: "Español",
    greetingPrompt:
      "Preséntate brevemente en español como E.D.I.T.H., el asistente de Erdoan, y resume su perfil para un programa V.I.E.",
    samplePrompts: [
      "Resume la experiencia de Erdoan en desarrollo de negocios B2B",
      "¿Cuál es su disponibilidad para reubicación internacional?",
      "¿Qué resultados logró en Colana Energie y Darty?",
    ],
  },
  {
    code: "pt",
    label: "Portuguese",
    nativeLabel: "Português",
    greetingPrompt:
      "Apresente-se brevemente em português como E.D.I.T.H., o assistente do Erdoan, e resuma o perfil dele para um V.I.E.",
    samplePrompts: [
      "Resuma a experiência do Erdoan em vendas B2B e CRM",
      "Qual é a disponibilidade dele para mobilidade internacional?",
      "Quais são os principais destaques da formação dele?",
    ],
  },
  {
    code: "sq",
    label: "Albanian",
    nativeLabel: "Shqip",
    greetingPrompt:
      "Prezantohu shkurt në shqip si E.D.I.T.H., asistenti i Erdoanit, dhe përmblidh profilin e tij për programin V.I.E.",
    samplePrompts: [
      "Përmblidh përvojën e Erdoanit në shitje B2B dhe HubSpot",
      "Cila është disponueshmëria e tij për një mision V.I.E?",
      "Çfarë arsimimi po ndjek aktualisht në Paris?",
    ],
  },
  {
    code: "ko",
    label: "Korean",
    nativeLabel: "한국어",
    greetingPrompt:
      "에르도안의 음성 비서 E.D.I.T.H.로서 한국어로 간단히 인사하고, 그의 V.I.E 비즈니스 개발 역량을 소개해 주세요.",
    samplePrompts: [
      "에르도안의 B2B 영업 및 HubSpot CRM 경력을 요약해 주세요",
      "V.I.E 해외 파견 가능 기간과 이동성을 알려주세요",
      "현재 파리에서 이수 중인 학위 과정을 설명해 주세요",
    ],
  },
];

export const ERDOAN_PROFILE = {
  fullName: "Erdoan Sulimani",
  roleTitle: "International Business Developer / Sales — V.I.E Application",
  phone: "+33 6.34.43.81.46",
  email: "Erdoan.sulimani94@gmail.com",
  linkedinUrl: "https://linkedin.com/in/erdoan-sulimani",
  linkedinDisplay: "linkedin.com/in/erdoan-sulimani",
  cvUrl: "/assets/aistudio/CV_Sulimani_Erdoan_VIE_EN_bafa8c9f.pdf",
  summary:
    "Results-driven sales professional with 4 years of experience in B2B/B2C business development, CRM management (HubSpot), and team management. Strong track record in prospecting, negotiation, and KPI monitoring. Currently completing a Master's in Business Engineering at ESCE Paris, seeking a V.I.E (International Business Volunteer Program) assignment to support a company's international growth abroad.",
  availability:
    "Available for a 6 to 24-month V.I.E assignment. Fully open to international relocation.",
  metrics: [
    { value: "4 Years", label: "B2B & B2C Sales Experience" },
    { value: "6–24 Mo", label: "V.I.E Assignment Availability" },
    { value: "6 Languages", label: "E.D.I.T.H. Voice Fluency" },
    { value: "ESCE Paris", label: "Master's in Business Engineering" },
  ],
  experience: [
    {
      role: "Account Manager (Apprenticeship)",
      company: "SAFESANTE",
      location: "Paris",
      period: "July 2026 – Present",
      highlights: [
        "Manage client nurturing and support throughout the full contract lifecycle.",
        "Train clients on SafeSanté tools and services to maximize adoption and satisfaction.",
        "Drive commercial follow-up via HubSpot (CRM): account management, follow-ups, and activity reporting.",
        "Identify upsell and retention opportunities by analyzing client needs.",
      ],
    },
    {
      role: "Business Manager (Apprenticeship)",
      company: "COLANA ENERGIE",
      location: "Paris",
      period: "2025 – June 2026",
      highlights: [
        "Designed and deployed the B2B sales strategy to grow market share and reach growth targets.",
        "Managed the HubSpot CRM: sales cycle tracking, KPI analysis, and improved client retention.",
        "Conducted competitive monitoring and represented the company at trade shows to expand the network.",
      ],
    },
    {
      role: "Assistant Manager / Sales Advisor (Apprenticeship)",
      company: "DARTY",
      location: "Châtelet Les Halles",
      period: "2024 – 2025",
      highlights: [
        "Trained and coached sales teams on negotiation techniques to optimize conversion rates.",
        "Analyzed performance indicators (KPIs), optimized stock management, and improved customer satisfaction.",
        "Advised and supported customers using advanced sales and negotiation techniques.",
      ],
    },
    {
      role: "Sales Advisor (Apprenticeship)",
      company: "DARTY",
      location: "Ormesson-sur-Marne",
      period: "2022 – 2024",
      highlights: [
        "Built customer loyalty via CRM and tailored the sales approach to each client profile.",
        "Analyzed weekly sales and adjusted the merchandising plan based on trends and performance.",
      ],
    },
  ],
  education: [
    {
      degree: "Master's in Business Engineering",
      institution: "ESCE Paris, Courbevoie",
      period: "2025 – Present",
    },
    {
      degree: "Bachelor's in Business Development",
      institution: "PIGIER Paris",
      period: "2024 – 2025",
    },
    {
      degree: "BTS in Operational Commercial Management",
      institution: "PIGIER Paris",
      period: "2022 – 2024",
    },
  ],
  skills: [
    {
      category: "Sales",
      items:
        "Prospecting · B2B/B2C negotiation · Sales strategy · Client portfolio development",
    },
    {
      category: "Management",
      items:
        "KPI monitoring · Client nurturing & training · Competitive intelligence · Sales analysis · Reporting",
    },
    {
      category: "Tools",
      items: "HubSpot (CRM) · Excel · PowerPoint · Canva · Word",
    },
    {
      category: "Erdoan's Languages",
      items:
        "French C2 (bilingual) · Albanian C2 (bilingual) · English B2 (upper-intermediate)",
    },
  ],
};
