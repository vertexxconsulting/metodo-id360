import { BANK } from "./id360Data";

export interface ID360ReviewPreset {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  stageState: "stage1_complete" | "full_360";
  participant: string;
  email: string;
  whatsapp: string;
  answers: {
    pessoal: Record<string, number>;
    profissional: Record<string, number>;
  };
  reflections: {
    pessoal: string;
    profissional: string;
  };
  rawLegacyJson?: string;
}

/**
 * Converts target adjusted scores (1..5, where 5 is highest alignment)
 * into raw user Likert answers (1..5), accounting for `reverse: true` items.
 */
export function buildDimensionRawAnswers(
  category: "pessoal" | "profissional",
  dimIndex: number,
  adjustedValues: [number, number, number, number, number, number, number, number]
): Record<string, number> {
  const dim = BANK[category][dimIndex];
  const out: Record<string, number> = {};
  dim.items.forEach((item, itemIdx) => {
    const adj = adjustedValues[itemIdx];
    const raw = item.reverse ? 6 - adj : adj;
    out[`${dimIndex}-${itemIdx}`] = raw;
  });
  return out;
}

/**
 * Preset 1: Etapa 1 Concluída (64 afirmações pessoais respondidas, Etapa 2 pendente)
 * Demonstra a Devolutiva Pessoal imediata ao concluir a Etapa 1, incluindo divergência interna
 * e desempate determinístico de prioridades.
 */
function createStage1OnlyPreset(): ID360ReviewPreset {
  const pessoal: Record<string, number> = {
    // 0: Identidade e autoestima -> sum=31 (71,9)
    ...buildDimensionRawAnswers("pessoal", 0, [4, 4, 4, 4, 4, 4, 4, 3]),
    // 1: Regulação emocional -> sum=21 (40,6) - Prioridade 1
    ...buildDimensionRawAnswers("pessoal", 1, [3, 2, 3, 2, 3, 2, 4, 2]),
    // 2: Segurança e confiança -> sum=29 (65,6)
    ...buildDimensionRawAnswers("pessoal", 2, [4, 3, 4, 3, 4, 4, 4, 3]),
    // 3: Crenças e interpretações -> sum=28 (62,5)
    ...buildDimensionRawAnswers("pessoal", 3, [4, 3, 4, 3, 4, 3, 4, 3]),
    // 4: Limites e autonomia -> sum=24 (50,0) com forte divergência interna (afirmativos=4.5, reativos=1.5)
    ...buildDimensionRawAnswers("pessoal", 4, [5, 1, 4, 2, 5, 1, 4, 2]),
    // 5: Vínculos e pertencimento -> sum=33 (78,1)
    ...buildDimensionRawAnswers("pessoal", 5, [4, 4, 4, 4, 5, 4, 4, 4]),
    // 6: Controle e flexibilidade -> sum=24 (50,0) - empate com Limites e autonomia (50,0)
    ...buildDimensionRawAnswers("pessoal", 6, [3, 3, 3, 3, 3, 3, 3, 3]),
    // 7: Propósito, valores e sentido -> sum=37 (90,6) - Ponto Forte Principal
    ...buildDimensionRawAnswers("pessoal", 7, [5, 4, 5, 5, 5, 4, 5, 4]),
  };

  return {
    id: "stage1_only",
    title: "Caso 1 · Etapa 1 Concluída (Relatório Pessoal)",
    subtitle: "64/64 afirmações pessoais · Etapa profissional ainda não iniciada",
    badge: "Etapa 1 · Pessoal",
    description:
      "Valida a entrega imediata da Devolutiva Pessoal ao concluir as primeiras 64 afirmações, com Roda Pessoal, divergência interna em Limites e autonomia (50,0) e empate técnico na faixa de prioridade.",
    stageState: "stage1_complete",
    participant: "Marina Costa",
    email: "marina.costa@exemplo.com.br",
    whatsapp: "(11) 99812-4401",
    answers: {
      pessoal,
      profissional: {},
    },
    reflections: {
      pessoal:
        "Nos últimos meses percebo facilidade para manter clareza de propósito, mas tenho dificuldade de sustentar limites quando pessoas próximas pedem ajuda de última hora ou quando sou contrariada sob pressão.",
      profissional: "",
    },
  };
}

/**
 * Preset 2: Caso Completo & Regressão (128 afirmações concluídas)
 * Inclui obrigatoriamente:
 * - Identidade e autoestima = 46,9 (sum = 23 -> mean = 2.875 -> index = 46.9)
 * - Delegação e autonomia = 93,8 (sum = 38 -> mean = 4.75 -> index = 93.8)
 * - Pontuação máxima = 100,0 em Propósito, valores e sentido (sum = 40)
 * - Divergência interna dentro de dimensão
 * - Empate entre prioridades
 */
function createRegressionFull360Preset(): ID360ReviewPreset {
  const pessoal: Record<string, number> = {
    // 0: Identidade e autoestima -> sum=23 -> mean=2.875 -> 46,9/100 (com divergência interna: diretos=4,4,4,3 e invertidos=2,2,2,2)
    ...buildDimensionRawAnswers("pessoal", 0, [4, 2, 4, 2, 4, 2, 3, 2]),
    // 1: Regulação emocional -> sum=25 -> 53,1/100
    ...buildDimensionRawAnswers("pessoal", 1, [4, 2, 4, 3, 3, 2, 4, 3]),
    // 2: Segurança e confiança -> sum=30 -> 68,8/100
    ...buildDimensionRawAnswers("pessoal", 2, [4, 3, 4, 4, 4, 3, 4, 4]),
    // 3: Crenças e interpretações -> sum=28 -> 62,5/100
    ...buildDimensionRawAnswers("pessoal", 3, [4, 3, 4, 3, 4, 3, 4, 3]),
    // 4: Limites e autonomia -> sum=23 -> 46,9/100 (Empate com Identidade e autoestima em 46,9!)
    ...buildDimensionRawAnswers("pessoal", 4, [3, 2, 4, 2, 3, 3, 3, 3]),
    // 5: Vínculos e pertencimento -> sum=33 -> 78,1/100
    ...buildDimensionRawAnswers("pessoal", 5, [4, 4, 4, 4, 5, 4, 4, 4]),
    // 6: Controle e flexibilidade -> sum=27 -> 59,4/100
    ...buildDimensionRawAnswers("pessoal", 6, [4, 3, 4, 3, 4, 3, 3, 3]),
    // 7: Propósito, valores e sentido -> sum=40 -> 100,0/100 (Pontuação máxima)
    ...buildDimensionRawAnswers("pessoal", 7, [5, 5, 5, 5, 5, 5, 5, 5]),
  };

  const profissional: Record<string, number> = {
    // 0: Comunicação assertiva -> sum=34 -> 81,3/100
    ...buildDimensionRawAnswers("profissional", 0, [5, 4, 4, 4, 4, 4, 5, 4]),
    // 1: Delegação e autonomia -> sum=38 -> mean=4.75 -> 93,8/100 (Caso de regressão obrigatório: força consolidada 93,8 coexistindo com Identidade e autoestima 46,9)
    ...buildDimensionRawAnswers("profissional", 1, [5, 5, 5, 4, 5, 5, 5, 4]),
    // 2: Gestão de conflitos -> sum=24 -> 50,0/100 (Prioridade profissional com divergência interna)
    ...buildDimensionRawAnswers("profissional", 2, [4, 2, 4, 2, 4, 2, 4, 2]),
    // 3: Decisões sob pressão -> sum=29 -> 65,6/100
    ...buildDimensionRawAnswers("profissional", 3, [4, 3, 4, 3, 4, 4, 4, 3]),
    // 4: Influência e motivação -> sum=32 -> 75,0/100
    ...buildDimensionRawAnswers("profissional", 4, [4, 4, 4, 4, 4, 4, 4, 4]),
    // 5: Gestão de pessoas -> sum=24 -> 50,0/100 (Empate de prioridade profissional em 50,0)
    ...buildDimensionRawAnswers("profissional", 5, [3, 2, 4, 2, 3, 2, 5, 3]),
    // 6: Adaptabilidade -> sum=35 -> 84,4/100
    ...buildDimensionRawAnswers("profissional", 6, [5, 4, 4, 4, 5, 4, 5, 4]),
    // 7: Liderança e cultura -> sum=36 -> 87,5/100
    ...buildDimensionRawAnswers("profissional", 7, [5, 4, 5, 4, 5, 4, 5, 4]),
  };

  return {
    id: "regression_full_360",
    title: "Caso 2 · Completo 360° (Regressão 46,9 × 93,8 + 100,0)",
    subtitle: "128/128 afirmações · Identidade (46,9) × Delegação (93,8) · Propósito (100,0)",
    badge: "Caso de Regressão 360°",
    description:
      "Valida as duas etapas completas, o cruzamento assimétrico obrigatório onde Identidade e autoestima (46,9) coexiste com força preservada em Delegação e autonomia (93,8), pontuação máxima (100,0), itens invertidos e desempate.",
    stageState: "full_360",
    participant: "Rafael Vasconcelos",
    email: "rafael.vasconcelos@empresa.com.br",
    whatsapp: "(11) 98765-1020",
    answers: {
      pessoal,
      profissional,
    },
    reflections: {
      pessoal:
        "Cobro muito de mim mesmo quando recebo críticas pessoais e às vezes comparo minha trajetória com a de pares, embora tenha muita clareza dos meus valores e propósito.",
      profissional:
        "No trabalho confio fortemente na equipe, delego com critérios claros de entrega e mantenho ritmo de decisão, mas adio conversas difíceis e feedbacks corretivos para evitar desgaste.",
    },
  };
}

/**
 * Preset 3: Importação de JSON Antigo com Reflexões em Branco e Cruzamento sem Evidência Suficiente
 * Demonstra compatibilidade retroativa com exportações JSON legadas, tratamento explícito de reflexões
 * em branco e sinalização metodológica quando um cruzamento não possui evidência suficiente nos itens.
 */
function createLegacyJsonInsufficientEvidencePreset(): ID360ReviewPreset {
  const neutralThree: [number, number, number, number, number, number, number, number] = [
    3, 3, 3, 3, 3, 3, 3, 3,
  ];

  const pessoal: Record<string, number> = {
    // Todas as dimensões neutras (3/5 -> 50,0/100) exceto Vínculos (78,1) e Regulação (40,6)
    // Isso garante que pares com respostas todas 3/5 (sem itens de força >=4 nem atrito <=2)
    // acionem explicitamente o aviso de "Cruzamento sem Evidência Suficiente nos Itens".
    ...buildDimensionRawAnswers("pessoal", 0, neutralThree),
    ...buildDimensionRawAnswers("pessoal", 1, [3, 2, 3, 2, 3, 2, 3, 3]), // 40,6
    ...buildDimensionRawAnswers("pessoal", 2, neutralThree),
    ...buildDimensionRawAnswers("pessoal", 3, neutralThree),
    ...buildDimensionRawAnswers("pessoal", 4, neutralThree),
    ...buildDimensionRawAnswers("pessoal", 5, [4, 4, 4, 4, 5, 4, 4, 4]), // 78,1
    ...buildDimensionRawAnswers("pessoal", 6, neutralThree),
    ...buildDimensionRawAnswers("pessoal", 7, [4, 4, 4, 4, 4, 4, 4, 4]), // 75,0
  };

  const profissional: Record<string, number> = {
    ...buildDimensionRawAnswers("profissional", 0, [3, 2, 3, 2, 3, 2, 3, 3]), // 40,6
    ...buildDimensionRawAnswers("profissional", 1, neutralThree),
    ...buildDimensionRawAnswers("profissional", 2, [4, 4, 4, 4, 5, 4, 4, 4]), // 78,1
    ...buildDimensionRawAnswers("profissional", 3, neutralThree),
    ...buildDimensionRawAnswers("profissional", 4, neutralThree),
    ...buildDimensionRawAnswers("profissional", 5, neutralThree),
    ...buildDimensionRawAnswers("profissional", 6, neutralThree),
    ...buildDimensionRawAnswers("profissional", 7, [4, 4, 4, 4, 4, 4, 4, 4]), // 75,0
  };

  const legacyPayload = {
    versao: "1.0",
    metodo: "MÉTODO ID360",
    data: "2025-02-14T14:20:00.000Z",
    participante: "Participante Legado (JSON v1.0)",
    respostas: {
      pessoal,
      profissional,
    },
    reflexoes: {
      pessoal: "",
      profissional: "",
    },
  };

  return {
    id: "legacy_json_blank_reflection",
    title: "Caso 3 · JSON Legado + Reflexões em Branco + Sem Evidência",
    subtitle: "Importação JSON v1.0 · Reflexões vazias · Cruzamento com respostas neutras (3/5)",
    badge: "Compatibilidade JSON Legado",
    description:
      "Valida a importação de JSON antigo sem campos novos, o tratamento explícito de reflexões em branco e a sinalização metodológica de cruzamento sem evidência suficiente nos itens (sem inventar explicação emocional).",
    stageState: "full_360",
    participant: legacyPayload.participante,
    email: "",
    whatsapp: "",
    answers: {
      pessoal,
      profissional,
    },
    reflections: {
      pessoal: "",
      profissional: "",
    },
    rawLegacyJson: JSON.stringify(legacyPayload, null, 2),
  };
}

export const ID360_REVIEW_PRESETS: ID360ReviewPreset[] = [
  createRegressionFull360Preset(),
  createStage1OnlyPreset(),
  createLegacyJsonInsufficientEvidencePreset(),
];
