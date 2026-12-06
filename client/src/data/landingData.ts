// ============================================================================
// ID360 — Core Copy Constants, Cross-Correlation Wheel Math & Validation Logic
// ============================================================================

export interface RadarAxis {
  id: string;
  label: string;
  shortLabel: string;
  personalScore: number;
  executiveScore: number;
  leakDescription: string;
  personalVector: string;
  executiveImpact: string;
}

export const HERO_COPY = {
  badge: "NOVA AUDITORIA COMPORTAMENTAL 2026",
  headline:
    "Você não bateu no teto da sua competência técnica. Bateu no teto das feridas emocionais que tenta esconder atrás do seu crachá.",
  subheadline:
    "O ID360 cruza 128 vetores ocultos da sua vida pessoal e executiva para expor a causa raiz de você trabalhar 14 horas por dia, carregar pessoas nas costas e continuar estagnado financeiramente.",
  ctaPrimary: "FAZER MEU DIAGNÓSTICO ID360 AGORA",
  guaranteeSeal: "Garantia incondicional de 7 dias",
  authorityProof:
    "Auditoria Psicoemocional e Executiva de Alta Precisão — não é mais um teste de perfil genérico.",
} as const;

export const PROBLEM_COPY = {
  title: "O sintoma não é a falta de gestão. É o que você tolera.",
  connectionParagraph:
    "Você tem inteligência, ambição e entrega resultados. Mas a portas fechadas, a realidade é brutal.",
  painCards: [
    {
      id: "centralizacao",
      title: "Centralização Crônica",
      description: "sensação de ser o único a fazer bem-feito.",
    },
    {
      id: "conflito",
      title: "Fuga do Conflito",
      description: "evitar conversas difíceis e tolerar incompetência.",
    },
    {
      id: "esgotamento",
      title: "Esgotamento Contaminante",
      description: "o trabalho destruindo a paz em casa.",
    },
    {
      id: "teto",
      title: "O Teto Financeiro",
      description: "esforço máximo, escala zero.",
    },
  ],
  shockBox:
    "Disseram que você precisava de outro curso de liderança ou de um teste genérico tipo DISC/MBTI. Eles ignoram uma verdade matemática: um padrão de insegurança, medo de rejeição ou necessidade de controle na sua vida pessoal sempre cobrará pedágio na sua tomada de decisão financeira.",
} as const;

export const METHOD_COPY = {
  title: "O Mecanismo ID360: A Matriz de Correlação Cruzada",
  subtitle:
    "O teste não mede apenas quem você é na sala de reuniões. Ele escaneia a interface entre quem você é quando está sozinho e o impacto disso nos seus negócios.",
  pillars: [
    {
      id: "raio-x",
      number: "01",
      title: "Raio-X Pessoal — 64 Vetores Críticos",
      description:
        "identidade, blindagem emocional, carências de aprovação e padrões inconscientes de fuga.",
    },
    {
      id: "auditoria",
      number: "02",
      title: "Auditoria de Liderança — 64 Vetores Práticos",
      description:
        "delegação cirúrgica, firmeza em conflitos, influência magnética e velocidade de decisão sob estresse.",
    },
    {
      id: "algoritmo",
      number: "03",
      title: "Algoritmo de Impacto Cruzado",
      description:
        "conecta os pontos e revela exatamente como um bloqueio pessoal está fazendo você perder dinheiro ou reter funcionários ruins.",
    },
    {
      id: "dossie",
      number: "04",
      title: "Dossiê Analítico com Rota 30-60-90 Dias",
      description:
        "manual prático com as microações exatas dos próximos 3 meses para furar o teto financeiro.",
    },
  ],
  deliverablesTitle: "O Que Você Recebe",
  deliverables: [
    {
      title: "Acesso imediato à Plataforma ID360",
      detail: "(questionário dinâmico, calibrado contra respostas manipuladas).",
    },
    {
      title: "Dossiê Analítico Completo em PDF",
      detail: "— o mapa definitivo de onde sua energia e autoridade estão vazando.",
    },
    {
      title: "Roteiro Tático 30-60-90",
      detail:
        "— as decisões do mês 1, 2 e 3 para destravar o próximo patamar de renda e tempo livre.",
    },
  ],
} as const;

export const BONUS_COPY = {
  title: "Dois Guias Fundamentais Inclusos Sem Custo Extra",
  narrativeBridge:
    "Os dois bônus atacam as duas metades do mesmo problema: a raiz oculta que sabota (pessoal) e a alavanca que acelera (profissional).",
  urgencyBadge: "Por Tempo Limitado",
  cards: [
    {
      id: "almas-feridas",
      title: 'Livro Digital "Curando Almas Feridas"',
      tag: "A Raiz Pessoal da Sabotagem",
      imageSrc: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_18.03.24_675fe1e1.jpeg",
      imageAlt: "Livro Curando Almas Feridas — Patrick Teixeira",
      description:
        'rejeição, culpa, carência de validação e traumas que se disfarçam de perfeccionismo, centralização e incapacidade de dizer "não". É a cura da base para sustentar o crescimento sem colapsar a saúde.',
    },
    {
      id: "escada-invisivel",
      title: 'Livro Digital "A Escada Invisível"',
      tag: "O Manual Tático de Carreira e Poder",
      imageSrc: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_18.04_ebb1d7c3.jpeg",
      imageAlt: "Livro A Escada Invisível — Patrick Teixeira",
      description:
        "as regras não escritas do jogo do poder, posicionamento estratégico, leitura do jogo corporativo e negociação de ganhos de alto valor.",
    },
  ],
} as const;

export const COMPARISON_COPY = {
  leftColumnHeader: "Líder Refém (Sem ID360)",
  rightColumnHeader: "Líder Estrategista (Com ID360)",
  rows: [
    {
      withoutId360: "Escravo da rotina, refém da própria equipe",
      withId360: "Líder que delega com firmeza e ganha tempo livre.",
    },
    {
      withoutId360: "Decisões sob ansiedade e cansaço",
      withId360: "Frieza estratégica guiada por dados comportamentais.",
    },
    {
      withoutId360: "Teto financeiro travado por autossabotagem",
      withId360: "Rompimento dos bloqueios e postura de alto ganho.",
    },
    {
      withoutId360: "Estresse levado para a família",
      withId360: "Separação lúcida entre vida íntima e execução profissional.",
    },
  ],
} as const;

export const GUARANTEE_COPY = {
  title: "Garantia Incondicional de 7 Dias",
  fullText:
    "Garantia Incondicional de 7 Dias — Complete as questões e receba seu dossiê. Se você não enxergar com clareza cirúrgica os pontos cegos que estão travando seus resultados, devolvemos 100% do seu dinheiro. Sem justificativas. O risco é todo nosso.",
} as const;

export const HOTMART_CHECKOUT_URL = "https://pay.hotmart.com/P108819690P";

export const PRICING_COPY = {
  ctaButton: "DESTRAVAR MEU ACESSO AO ID360 AGORA",
  scarcityNote: "Condição promocional válida apenas para esta turma.",
  checkoutUrl: HOTMART_CHECKOUT_URL,
  plan: {
    id: "diagnostico",
    name: "Diagnóstico ID360",
    badge: "ACESSO COMPLETO · 128 VETORES (64 PESSOAIS + 64 EXECUTIVOS)",
    description:
      "Teste completo (128 vetores), Dossiê Analítico, Rota 30-60-90 e os dois livros bônus.",
    priceText: "R$ 47,00",
    paymentNote: "Pagamento único · Acesso exclusivo enviado por e-mail",
    features: [
      "Teste completo com 128 vetores (64 Pessoais + 64 Executivos)",
      "Dossiê Analítico Completo em PDF",
      "Roteiro Tático com Rota 30-60-90 Dias",
      'Bônus 1: Livro Digital "Curando Almas Feridas"',
      'Bônus 2: Livro Digital "A Escada Invisível"',
    ],
  },
} as const;

export const FAQ_COPY = [
  {
    id: "faq-1",
    question: "Quanto tempo leva para preencher o teste?",
    answer:
      "O mapeamento dos 128 vetores leva entre 18 e 25 minutos. O questionário é dinâmico e direto ao ponto, projetado para a rotina executiva, podendo ser respondido pelo smartphone ou computador em uma única sessão focada.",
  },
  {
    id: "faq-2",
    question: "Como recebo meu acesso e meu dossiê em PDF?",
    answer:
      "Imediatamente após a aprovação da compra na Hotmart, você recebe um e-mail de boas-vindas e um segundo e-mail separado com sua senha exclusiva gerada para o seu acesso individual. Ao finalizar os 128 vetores, o Dossiê Completo em PDF e a Rota 30-60-90 são liberados na hora.",
  },
  {
    id: "faq-3",
    question: "Funciona para quem não tem equipe ou é autônomo?",
    answer:
      'Sim. O teto financeiro e a sobrecarga operacional atingem profissionais liberais, consultores, médicos, advogados e empresários individuais com a mesma força. O ID360 identifica os padrões de precificação baixa, dificuldade de dizer "não" a clientes abusivos e autossabotagem na expansão da renda.',
  },
  {
    id: "faq-4",
    question: "Qual a diferença para testes de RH comuns como DISC e MBTI?",
    answer:
      "Testes como DISC e MBTI apenas rotulam seu temperamento superficial no ambiente corporativo. O ID360 realiza uma Auditoria de Correlação Cruzada: ele cruza 64 vetores da sua estrutura psicoemocional íntima com 64 vetores práticos de liderança e decisão, apontando exatamente onde feridas pessoais estão drenando seu caixa e sua autoridade.",
  },
] as const;

export const FOOTER_COPY = {
  links: [
    { id: "termos", label: "Termos de Uso" },
    { id: "privacidade", label: "Política de Privacidade" },
    { id: "suporte", label: "Suporte" },
  ],
  disclaimer: "Este produto não substitui acompanhamento psicológico ou médico.",
} as const;

export const RADAR_AXES: RadarAxis[] = [
  {
    id: "identidade-delegacao",
    label: "Identidade × Delegação Cirúrgica",
    shortLabel: "Delegação",
    personalScore: 38,
    executiveScore: 84,
    personalVector: "Necessidade de Controle & Validação (Vetor P-14)",
    executiveImpact: "Centralização Crônica — Retrabalho em 72% das entregas da equipe",
    leakDescription:
      "Competência técnica alta (84%), mas blindagem de identidade baixa (38%) gera incapacidade de soltar o operacional.",
  },
  {
    id: "rejeicao-conflito",
    label: "Blindagem Emocional × Firmeza em Conflitos",
    shortLabel: "Conflitos",
    personalScore: 32,
    executiveScore: 79,
    personalVector: "Carência de Aprovação & Fuga de Atrito (Vetor P-29)",
    executiveImpact: "Fuga do Conflito — Retenção de profissionais abaixo da média por meses",
    leakDescription:
      "Você sabe exatamente quem não entrega (79%), mas o receio inconsciente de confronto (32%) adia demissões e cobranças.",
  },
  {
    id: "limites-esgotamento",
    label: "Paz Íntima × Energia Executiva",
    shortLabel: "Limites",
    personalScore: 29,
    executiveScore: 91,
    personalVector: "Hipercompensação & Culpa no Descanso (Vetor P-47)",
    executiveImpact: "Esgotamento Contaminante — 14h de jornada invadindo a estabilidade familiar",
    leakDescription:
      "Entrega extrema no trabalho (91%) sustentada pelo sacrifício da desconexão em casa (29%).",
  },
  {
    id: "merecimento-teto",
    label: "Autoimagem × Decisão sob Estresse",
    shortLabel: "Escala Financeira",
    personalScore: 41,
    executiveScore: 88,
    personalVector: "Bloqueio de Merecimento & Excesso de Esforço (Vetor P-58)",
    executiveImpact: "O Teto Financeiro — Esforço máximo no operacional com escala zero de margem",
    leakDescription:
      "Alta capacidade de execução (88%) travada por padrões inconscientes de autossabotagem em negociações de alto valor (41%).",
  },
  {
    id: "autonomia-influencia",
    label: "Segurança Interna × Influência Magnética",
    shortLabel: "Autoridade",
    personalScore: 44,
    executiveScore: 82,
    personalVector: "Síndrome do Salvador Operacional (Vetor P-61)",
    executiveImpact: "Equipe dependente que pede permissão para cada microdecisão",
    leakDescription:
      "Presença técnica respeitada (82%), mas padrão de carregar pessoas nas costas (44%) drena o tempo estratégico.",
  },
  {
    id: "clareza-velocidade",
    label: "Frieza Emocional × Velocidade de Decisão",
    shortLabel: "Decisão",
    personalScore: 36,
    executiveScore: 86,
    personalVector: "Paralisia por Perfeccionismo Defensivo (Vetor P-19)",
    executiveImpact: "Janelas financeiras perdidas por excesso de revisão sob ansiedade",
    leakDescription:
      "Visão estratégica apurada (86%) desacelerada por tensão emocional em movimentos de risco (36%).",
  },
];

export interface Point2D {
  x: number;
  y: number;
}

export function polarToCartesian(
  centerX: number,
  centerY: number,
  maxRadius: number,
  angleIndex: number,
  totalAxes: number,
  scorePercent: number
): Point2D {
  const clamped = Math.max(0, Math.min(100, scorePercent));
  const radius = (clamped / 100) * maxRadius;
  const angleRadians = ((Math.PI * 2) / totalAxes) * angleIndex - Math.PI / 2;
  return {
    x: Number((centerX + radius * Math.cos(angleRadians)).toFixed(2)),
    y: Number((centerY + radius * Math.sin(angleRadians)).toFixed(2)),
  };
}

export function buildRadarPolygonPoints(
  centerX: number,
  centerY: number,
  maxRadius: number,
  scores: number[]
): string {
  if (scores.length === 0) return "";
  return scores
    .map((score, idx) => {
      const pt = polarToCartesian(centerX, centerY, maxRadius, idx, scores.length, score);
      return `${pt.x},${pt.y}`;
    })
    .join(" ");
}

export function calculateCrossCorrelationMetrics(axes: RadarAxis[]) {
  if (axes.length === 0) {
    return {
      avgExecutive: 0,
      avgPersonal: 0,
      leakageIndex: 0,
    };
  }
  const sumExec = axes.reduce((acc, a) => acc + a.executiveScore, 0);
  const sumPers = axes.reduce((acc, a) => acc + a.personalScore, 0);
  const avgExecutive = Math.round(sumExec / axes.length);
  const avgPersonal = Math.round(sumPers / axes.length);
  const leakageIndex = Math.max(0, avgExecutive - avgPersonal);

  return {
    avgExecutive,
    avgPersonal,
    leakageIndex,
  };
}
