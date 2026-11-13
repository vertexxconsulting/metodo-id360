import {
  ADVICE_PESSOAL,
  ADVICE_PROFISSIONAL,
  BANK,
  PROFESSIONAL_PERSONAL_MAP,
} from "./id360Data";

export type ScoreBand =
  | "ponto_forte"
  | "equilibrio"
  | "em_desenvolvimento"
  | "atencao_prioritaria";

export interface ItemInsight {
  id: string;
  questionNumber: number;
  text: string;
  reverse: boolean;
  rawValue: number;
  adjustedValue: number; // 1 (highest friction) to 5 (highest alignment)
  summary: string;
}

export interface DimensionAnalysis {
  category: "pessoal" | "profissional";
  dimIndex: number;
  name: string;
  mean: number;
  index: number; // 0-100
  band: ScoreBand;
  bandLabel: string;
  answeredCount: number;
  isComplete: boolean;
  affirmativeMean: number; // average adjusted on reverse=false
  reactiveMean: number; // average adjusted on reverse=true
  patternNote: string;
  interpretation: string;
  advice: string;
  strongestItems: ItemInsight[];
  frictionItems: ItemInsight[];
}

export interface CategoryAnalysis {
  category: "pessoal" | "profissional";
  overallIndex: number;
  profileBand: ScoreBand;
  profileLabel: string;
  headline: string;
  narrative: string;
  dimensions: DimensionAnalysis[];
  strengths: DimensionAnalysis[];
  focusAreas: DimensionAnalysis[];
  countsByBand: Record<ScoreBand, number>;
  spread: number;
  topFrictionItems: ItemInsight[];
  topStrengthItems: ItemInsight[];
  plan30: string;
  plan60: string;
  plan90: string;
}

export interface CrossConnectionInsight {
  professionalDim: DimensionAnalysis;
  personalDim: DimensionAnalysis;
  hypothesis: string;
  combinedState: string;
}

export interface Full360Analysis {
  pessoal: CategoryAnalysis;
  profissional: CategoryAnalysis;
  globalIndex: number;
  globalBandLabel: string;
  crossBalanceHeadline: string;
  crossBalanceNarrative: string;
  crossConnections: CrossConnectionInsight[];
  reflection?: {
    pessoal: string;
    profissional: string;
  };
}

const BAND_LABELS: Record<ScoreBand, string> = {
  ponto_forte: "Ponto de Apoio Consolidado",
  equilibrio: "Em Equilíbrio Funcional",
  em_desenvolvimento: "Em Desenvolvimento",
  atencao_prioritaria: "Área Prioritária de Atenção",
};

const DIMENSION_INTERPRETATIONS: Record<
  "pessoal" | "profissional",
  Array<Record<ScoreBand, string>>
> = {
  pessoal: [
    // 0: Identidade e autoestima
    {
      ponto_forte:
        "Suas respostas mostram uma base estável de autovalorização: críticas e comparações tendem a ser processadas sem abalar seu senso de identidade.",
      equilibrio:
        "Você reconhece seu próprio valor na maior parte do tempo, embora críticas específicas ou comparações pontuais ainda possam gerar oscilação interna.",
      em_desenvolvimento:
        "Há sinais de que seu senso de valor pessoal oscila diante de críticas, comparações ou necessidade de demonstrar competência para ser aceito.",
      atencao_prioritaria:
        "Suas respostas indicam forte dependência de validação externa e autocrítica elevada diante de erros ou comparações, consumindo energia emocional.",
    },
    // 1: Regulação emocional
    {
      ponto_forte:
        "Você percebe sinais emocionais e físicos com antecedência e consegue escolher respostas conscientes mesmo sob frustração ou estresse.",
      equilibrio:
        "Na maioria das situações você mantém o equilíbrio, mas contratempos acumulados podem ocasionalmente prolongar irritações ou gerar reações mais intensas.",
      em_desenvolvimento:
        "Sob pressão ou contrariedade, a resposta emocional tende a ganhar velocidade antes da pausa reflexiva, gerando desgaste ou irritação prolongada.",
      atencao_prioritaria:
        "As respostas apontam alta reatividade ou acúmulo de tensão diante de contratempos, dificultando a recuperação rápida após momentos frustrantes.",
    },
    // 2: Segurança e confiança
    {
      ponto_forte:
        "Você constrói confiança de forma gradual e objetiva, conseguindo pedir apoio e sustentar discordâncias sem sentir o vínculo ameaçado.",
      equilibrio:
        "Você estabelece boas relações de confiança, ainda que em momentos de incerteza ou silêncio possa surgir leve cautela ou receio de exposição.",
      em_desenvolvimento:
        "Incertezas, silêncios ou receio de decepção tendem a ativar posturas defensivas, dificultando mostrar dúvidas ou discordar com tranquilidade.",
      atencao_prioritaria:
        "Há forte alerta relacional nas respostas: medo de rejeição ou decepção dificulta pedir ajuda, expressar dúvidas e manter segurança diante de divergências.",
    },
    // 3: Crenças e interpretações
    {
      ponto_forte:
        "Você demonstra flexibilidade cognitiva consistente: diferencia fatos de interpretações e revisa conclusões iniciais diante de novas evidências.",
      equilibrio:
        "Você costuma considerar alternativas de leitura, mas sob cansaço ou crítica pode ocasionalmente antecipar cenários negativos antes de checar os fatos.",
      em_desenvolvimento:
        "Primeiras impressões negativas ou antecipação de problemas tendem a ganhar peso de certeza antes mesmo de haver informações suficientes.",
      atencao_prioritaria:
        "Suas respostas revelam forte tendência à leitura catastrófica ou generalização diante de erros, tratando interpretações negativas como fatos.",
    },
    // 4: Limites e autonomia
    {
      ponto_forte:
        "Você sustenta escolhas coerentes com seus valores, negocia disponibilidade com respeito e consegue dizer não sem culpa paralisante.",
      equilibrio:
        "Você expressa limites em contextos conhecidos, mas ainda pode ceder a demandas para evitar atritos ou sentir desconforto ao priorizar sua agenda.",
      em_desenvolvimento:
        "Evitar conflitos ou desagradar outras pessoas tem levado você a aceitar demandas prejudiciais ou adiar posicionamentos necessários.",
      atencao_prioritaria:
        "As respostas sinalizam dificuldade expressiva em estabelecer limites: culpa, medo de discordância e concessão excessiva comprometem sua autonomia.",
    },
    // 5: Vínculos e pertencimento
    {
      ponto_forte:
        "Você cultiva vínculos respeitosos mantendo autenticidade, acolhendo diferenças e comunicando necessidades afetivas com clareza.",
      equilibrio:
        "Você mantém relações saudáveis no geral, com pontual tendência a se adaptar demais ou se retrair quando percebe divergências no grupo.",
      em_desenvolvimento:
        "A busca por aceitação pode estar levando a adaptações excessivas do seu jeito de ser ou a afastamento automático diante de discordâncias.",
      atencao_prioritaria:
        "As respostas indicam sensação de desconexão ou esforço intenso para agradar e ser aceito, prejudicando a espontaneidade nas relações.",
    },
    // 6: Controle e flexibilidade
    {
      ponto_forte:
        "Você distingue bem o que está sob sua influência direta, lida com imprevistos de forma serena e aceita diferentes maneiras de fazer as coisas.",
      equilibrio:
        "Você se adapta a mudanças planejadas, embora pendências abertas ou pequenos erros ainda possam gerar tensão ou necessidade de controle extra.",
      em_desenvolvimento:
        "Incertezas, mudanças de rota e formas diferentes de execução costumam gerar incômodo e dificuldade de desligar quando algo fica pendente.",
      atencao_prioritaria:
        "Há forte necessidade de previsibilidade e controle nos detalhes como busca de segurança, dificultando o descanso e ampliando frustrações com erros.",
    },
    // 7: Propósito e valores
    {
      ponto_forte:
        "Suas escolhas cotidianas dialogam diretamente com seus valores internos, mantendo clareza de propósito mesmo sem aplauso externo.",
      equilibrio:
        "Você tem boa clareza de propósito, ainda que pressões externas ou busca por resultados possam ocasionalmente desviar suas prioridades.",
      em_desenvolvimento:
        "Expectativas alheias e busca por reconhecimento externo têm competido com seus próprios valores na hora de definir prioridades.",
      atencao_prioritaria:
        "As respostas apontam desconexão entre prioridades pessoais e rotina atual, com forte dependência de aprovação ou resultados para sentir valor.",
    },
  ],
  profissional: [
    // 0: Comunicação assertiva
    {
      ponto_forte:
        "Sua comunicação combina clareza de expectativas, escuta ativa e feedback objetivo, sustentando alinhamentos mesmo em temas sensíveis.",
      equilibrio:
        "Você comunica diretrizes com boa clareza na rotina, mas conversas difíceis ou demandas inviáveis ainda podem gerar adiamento ou tensão sob pressão.",
      em_desenvolvimento:
        "Receio da reação alheia ou pressão de prazo tem levado ao adiamento de conversas necessárias, recusas difíceis ou ruídos na comunicação.",
      atencao_prioritaria:
        "Suas respostas indicam forte evitação de conversas difíceis e dificuldade em dizer não, alternando com comunicação tensa ou indireta sob pressão.",
    },
    // 1: Delegação e autonomia
    {
      ponto_forte:
        "Você delega com critérios objetivos de resultado e acompanhamento estruturado, ampliando a autonomia e maturidade decisória da equipe.",
      equilibrio:
        "Você compartilha responsabilidades importantes, embora em entregas críticas ainda tenda a acompanhar detalhes operacionais de perto.",
      em_desenvolvimento:
        "A desconfiança em entregas de terceiros ou receio de erros tem levado à centralização, acompanhamento excessivo ou retomada precoce de tarefas.",
      atencao_prioritaria:
        "Forte centralização operacional: a preferência por executar sozinho e a dificuldade em confiar nas entregas sobrecarregam você e limitam a equipe.",
    },
    // 2: Gestão de conflitos
    {
      ponto_forte:
        "Você aborda divergências de forma precoce, imparcial e orientada a acordos verificáveis, preservando respeito e entrega.",
      equilibrio:
        "Você media bem a maioria dos atritos, mas situações prolongadas ou desacordos diretos podem ocasionalmente gerar desconforto ou demora na abordagem.",
      em_desenvolvimento:
        "Tende a evitar posicionamentos para preservar harmonia aparente ou a deixar atritos sem resolução clara por mais tempo que o saudável.",
      atencao_prioritaria:
        "As respostas indicam grande dificuldade em sustentar conflitos construtivos: ora pela evitação prolongada, ora pela personalização do desacordo.",
    },
    // 3: Decisões sob pressão
    {
      ponto_forte:
        "Em cenários urgentes você mantém leitura de riscos, verifica fatos essenciais e comunica critérios com transparência e serenidade.",
      equilibrio:
        "Você decide com bom critério na maioria das demandas, mas picos de urgência podem reduzir a checagem prévia de informações ou a clareza do repasse.",
      em_desenvolvimento:
        "Sob estresse, a pressão percebida tende a acelerar decisões sem checagem suficiente ou gerar hesitação pelo peso da responsabilidade.",
      atencao_prioritaria:
        "Cenários de alta pressão comprometem significativamente a clareza das orientações e a análise de causas, gerando desgaste na tomada de decisão.",
    },
    // 4: Influência e motivação
    {
      ponto_forte:
        "Você mobiliza pessoas conectando propósito, reconhecimento específico e escuta individual, indo muito além da autoridade formal.",
      equilibrio:
        "Você reconhece entregas e adapta a fala à equipe, embora na correria o foco em cobranças possa superar conversas sobre propósito e desenvolvimento.",
      em_desenvolvimento:
        "A rotina operacional tem reduzido o espaço para reconhecimento específico, conexão com propósito e percepção precoce de desmotivação no time.",
      atencao_prioritaria:
        "As respostas mostram liderança muito apoiada em cobrança ou autoridade formal, com pouca escuta motivacional e conversas de desenvolvimento.",
    },
    // 5: Gestão de pessoas
    {
      ponto_forte:
        "Você combina combinados explícitos, acompanhamento regular de desempenho e responsabilização justa por acordos firmados.",
      equilibrio:
        "Você orienta a equipe quando demandado, mas pode tornar mais sistemáticos os rituais de acompanhamento e os combinados preventivos.",
      em_desenvolvimento:
        "Faltam rituais regulares de acompanhamento e clareza na responsabilização, fazendo com que ajustes aconteçam principalmente após erros.",
      atencao_prioritaria:
        "A gestão de desempenho aparece reativa e baseada em impressões pontuais, com dificuldade para cobrar acordos descumpridos e orientar melhorias.",
    },
    // 6: Adaptabilidade
    {
      ponto_forte:
        "Você revisa processos com abertura a evidências, estimula experimentação segura e acolhe questionamentos como fonte de aprendizado.",
      equilibrio:
        "Você aceita ajustes necessários quando os benefícios são claros, embora questionamentos diretos ou mudanças bruscas ainda peçam esforço consciente.",
      em_desenvolvimento:
        "Apego a planos decididos ou receio de perder controle dificulta testar métodos novos e aproveitar questionamentos da equipe como melhoria.",
      atencao_prioritaria:
        "Forte resistência a mudanças e leitura defensiva diante de questionamentos limitam a inovação, o aprendizado com erros e a busca por feedback.",
    },
    // 7: Liderança e cultura
    {
      ponto_forte:
        "Você sustenta segurança psicológica e coerência ética: incentiva relatos francos, assume erros e aplica critérios consistentes para todos.",
      equilibrio:
        "Você promove respeito nas rotinas, ainda que sob tensão haja espaço para reforçar a abertura a opiniões menos experientes e o reconhecimento de erros.",
      em_desenvolvimento:
        "Coerência de critérios, escuta a pessoas menos experientes e abertura para assumir falhas publicamente pedem atenção para fortalecer a cultura.",
      atencao_prioritaria:
        "As respostas sinalizam risco na segurança psicológica do ambiente: receio de exposição, inconsistência de tolerância ou rigidez diante de erros.",
    },
  ],
};

export function getBandFromIndex(index: number): ScoreBand {
  if (index >= 75) return "ponto_forte";
  if (index >= 55) return "equilibrio";
  if (index >= 35) return "em_desenvolvimento";
  return "atencao_prioritaria";
}

function summarizeItemImpact(
  text: string,
  reverse: boolean,
  rawValue: number,
  adjustedValue: number
): string {
  if (adjustedValue >= 4) {
    if (reverse) {
      return `Discordou (${rawValue}/5) de padrão limitante: "${text}"`;
    }
    return `Concordou (${rawValue}/5) com prática construtiva: "${text}"`;
  }
  if (adjustedValue <= 2) {
    if (reverse) {
      return `Assinalou alta identificação (${rawValue}/5) com ponto de atrito: "${text}"`;
    }
    return `Assinalou baixa frequência (${rawValue}/5) na prática: "${text}"`;
  }
  return `Posição intermediária (${rawValue}/5): "${text}"`;
}

export function analyzeDimension(
  category: "pessoal" | "profissional",
  dimIndex: number,
  answers: Record<string, number>
): DimensionAnalysis {
  const dim = BANK[category][dimIndex];
  const insights: ItemInsight[] = [];
  const affirmativeVals: number[] = [];
  const reactiveVals: number[] = [];
  let answeredCount = 0;

  dim.items.forEach((item, ii) => {
    const id = `${dimIndex}-${ii}`;
    const raw = answers[id];
    const hasAnswer = raw !== undefined;
    if (hasAnswer) answeredCount++;

    const effectiveRaw = hasAnswer ? raw : 3;
    const adjusted = item.reverse ? 6 - effectiveRaw : effectiveRaw;

    if (item.reverse) {
      reactiveVals.push(adjusted);
    } else {
      affirmativeVals.push(adjusted);
    }

    insights.push({
      id,
      questionNumber: dimIndex * 8 + ii + 1,
      text: item.text,
      reverse: item.reverse,
      rawValue: effectiveRaw,
      adjustedValue: adjusted,
      summary: summarizeItemImpact(item.text, item.reverse, effectiveRaw, adjusted),
    });
  });

  const allAdjusted = insights.map((i) => i.adjustedValue);
  const mean = allAdjusted.reduce((acc, v) => acc + v, 0) / allAdjusted.length;
  const index = Math.round((mean - 1) * 25 * 10) / 10;
  const band = getBandFromIndex(index);

  const affirmativeMean =
    affirmativeVals.reduce((a, b) => a + b, 0) / Math.max(1, affirmativeVals.length);
  const reactiveMean =
    reactiveVals.reduce((a, b) => a + b, 0) / Math.max(1, reactiveVals.length);

  let patternNote =
    "Equilíbrio moderado entre práticas conscientes e reações diante de contratempos.";
  if (affirmativeMean - reactiveMean >= 0.9) {
    patternNote =
      "Padrão de tensão sob pressão: você reconhece e pratica atitudes construtivas no cotidiano, mas reações automáticas (autocrítica, urgência ou receio) ainda geram atrito em momentos difíceis.";
  } else if (reactiveMean - affirmativeMean >= 0.9) {
    patternNote =
      "Baixa reatividade defensiva, porém com oportunidade clara de tornar mais frequentes e visíveis as práticas intencionais desta dimensão.";
  } else if (index >= 75) {
    patternNote =
      "Consistência elevada tanto nas atitudes intencionais quanto no controle de reações automáticas.";
  } else if (index < 40) {
    patternNote =
      "Desgaste simultâneo na prática intencional e nas respostas automáticas — excelente candidata para ações simples e frequentes nos próximos 30 dias.";
  }

  const strongestItems = [...insights]
    .filter((i) => i.adjustedValue >= 4)
    .sort((a, b) => b.adjustedValue - a.adjustedValue)
    .slice(0, 2);

  const frictionItems = [...insights]
    .filter((i) => i.adjustedValue <= 3)
    .sort((a, b) => a.adjustedValue - b.adjustedValue)
    .slice(0, 2);

  const adviceList = category === "pessoal" ? ADVICE_PESSOAL : ADVICE_PROFISSIONAL;

  return {
    category,
    dimIndex,
    name: dim.name,
    mean,
    index,
    band,
    bandLabel: BAND_LABELS[band],
    answeredCount,
    isComplete: answeredCount === dim.items.length,
    affirmativeMean: Math.round(affirmativeMean * 10) / 10,
    reactiveMean: Math.round(reactiveMean * 10) / 10,
    patternNote,
    interpretation: DIMENSION_INTERPRETATIONS[category][dimIndex][band],
    advice: adviceList[dimIndex],
    strongestItems,
    frictionItems,
  };
}

export function analyzeCategory(
  category: "pessoal" | "profissional",
  answers: Record<string, number>
): CategoryAnalysis {
  const dimensions = BANK[category].map((_, di) =>
    analyzeDimension(category, di, answers)
  );

  const overallIndex =
    Math.round(
      (dimensions.reduce((acc, d) => acc + d.index, 0) / dimensions.length) * 10
    ) / 10;
  const profileBand = getBandFromIndex(overallIndex);

  const countsByBand: Record<ScoreBand, number> = {
    ponto_forte: 0,
    equilibrio: 0,
    em_desenvolvimento: 0,
    atencao_prioritaria: 0,
  };
  dimensions.forEach((d) => {
    countsByBand[d.band]++;
  });

  const sortedAsc = [...dimensions].sort((a, b) => a.index - b.index);
  const sortedDesc = [...dimensions].sort((a, b) => b.index - a.index);

  const strengths = sortedDesc.slice(0, 2);
  const focusAreas = sortedAsc.slice(0, 2);
  const spread =
    Math.round((sortedDesc[0].index - sortedAsc[0].index) * 10) / 10;

  const domainLabel = category === "pessoal" ? "pessoal" : "profissional e de liderança";

  let headline = "";
  if (profileBand === "ponto_forte") {
    headline = `Perfil ${domainLabel} altamente consistente (${overallIndex.toFixed(1)}/100)`;
  } else if (profileBand === "equilibrio") {
    headline = `Base funcional com alavancas claras de evolução (${overallIndex.toFixed(1)}/100)`;
  } else if (profileBand === "em_desenvolvimento") {
    headline = `Momento de construção ativa com pontos de atrito mapeados (${overallIndex.toFixed(1)}/100)`;
  } else {
    headline = `Oportunidade prioritária de reorganização prática (${overallIndex.toFixed(1)}/100)`;
  }

  const contrastText =
    spread >= 32
      ? `Há um contraste expressivo de ${spread.toFixed(1)} pontos entre sua dimensão mais forte (${strengths[0].name}: ${strengths[0].index.toFixed(1)}) e sua área de menor índice (${focusAreas[0].name}: ${focusAreas[0].index.toFixed(1)}), indicando que você já possui âncoras sólidas que podem sustentar os ajustes necessários.`
      : spread <= 14
        ? `Suas 8 dimensões apresentam distribuição bastante uniforme (variação de apenas ${spread.toFixed(1)} pontos), sinalizando um padrão estável entre diferentes contextos.`
        : `Sua variação entre dimensões (${spread.toFixed(1)} pontos) mostra recursos claros em ${strengths[0].name} e espaço concreto de avanço em ${focusAreas[0].name}.`;

  const pluralDim = (count: number, singular: string, plural: string) =>
    `${count} ${count === 1 ? singular : plural}`;

  let narrative = "";
  if (countsByBand.atencao_prioritaria === 0 && countsByBand.em_desenvolvimento === 0) {
    narrative = `Nas 64 afirmações da etapa ${domainLabel}, nenhuma dimensão apresentou fragilidade crítica (${pluralDim(countsByBand.ponto_forte, "ponto de apoio consolidado", "pontos de apoio consolidados")} e ${countsByBand.equilibrio} em equilíbrio funcional). ${contrastText} Mesmo em índices altos, ${focusAreas.map((f) => f.name).join(" e ")} aparecem como as frentes de refinamento com maior potencial de ganho qualitativo.`;
  } else {
    narrative = `Com base nas suas 64 respostas na etapa ${domainLabel}, você apresenta ${pluralDim(countsByBand.ponto_forte, "dimensão consolidada", "dimensões consolidadas")}, ${countsByBand.equilibrio} em equilíbrio funcional, ${countsByBand.em_desenvolvimento} em desenvolvimento e ${countsByBand.atencao_prioritaria} em atenção prioritária. ${contrastText}`;
  }

  // Extract top 3 individual item frictions across all 64 items
  const allItems = dimensions.flatMap((d) =>
    BANK[category][d.dimIndex].items.map((it, ii) => {
      const id = `${d.dimIndex}-${ii}`;
      const raw = answers[id] ?? 3;
      const adjusted = it.reverse ? 6 - raw : raw;
      return {
        id,
        questionNumber: d.dimIndex * 8 + ii + 1,
        text: it.text,
        reverse: it.reverse,
        rawValue: raw,
        adjustedValue: adjusted,
        summary: summarizeItemImpact(it.text, it.reverse, raw, adjusted),
      };
    })
  );

  const topFrictionItems = [...allItems]
    .filter((i) => i.adjustedValue <= 3)
    .sort((a, b) => a.adjustedValue - b.adjustedValue)
    .slice(0, 3);

  const topStrengthItems = [...allItems]
    .filter((i) => i.adjustedValue >= 4)
    .sort((a, b) => b.adjustedValue - a.adjustedValue)
    .slice(0, 3);

  const primaryFocusNames = focusAreas.map((f) => f.name).join(" e ");
  const frictionExample = topFrictionItems[0]
    ? `começando pelo comportamento específico "${topFrictionItems[0].text}"`
    : `refinando práticas ligadas a ${focusAreas[0].name}`;

  const plan30 =
    category === "pessoal"
      ? `Foque em ${focusAreas[0].name} (${focusAreas[0].index.toFixed(1)}/100), ${frictionExample}. Registre ao menos 2 situações reais por semana em que você aplicou uma resposta alternativa.`
      : `Aplique combinados explícitos ligados a ${focusAreas[0].name} (${focusAreas[0].index.toFixed(1)}/100), ${frictionExample}, definindo 1 experimento prático com sua equipe.`;

  const plan60 =
    category === "pessoal"
      ? `Amplie a prática para ${focusAreas[1].name} (${focusAreas[1].index.toFixed(1)}/100), apoiando-se no seu ponto forte ${strengths[0].name} (${strengths[0].index.toFixed(1)}/100) e pedindo feedback de alguém de confiança.`
      : `Incorpore rituais de checagem envolvendo ${focusAreas[1].name} (${focusAreas[1].index.toFixed(1)}/100) e solicite retorno objetivo da equipe sobre clareza e autonomia percebida.`;

  const plan90 =
    category === "pessoal"
      ? `Revise sua evolução nos temas ${primaryFocusNames}, compare os registros dos últimos 90 dias e consolide os hábitos que reduziram desgaste.`
      : `Consolide os novos acordos de ${primaryFocusNames} nos rituais recorrentes da equipe e reavalie os índices após o ciclo de 90 dias.`;

  return {
    category,
    overallIndex,
    profileBand,
    profileLabel: BAND_LABELS[profileBand],
    headline,
    narrative,
    dimensions,
    strengths,
    focusAreas,
    countsByBand,
    spread,
    topFrictionItems,
    topStrengthItems,
    plan30,
    plan60,
    plan90,
  };
}

export function analyzeFull360(
  personalAnswers: Record<string, number>,
  professionalAnswers: Record<string, number>,
  reflections?: { pessoal: string; profissional: string }
): Full360Analysis {
  const pessoal = analyzeCategory("pessoal", personalAnswers);
  const profissional = analyzeCategory("profissional", professionalAnswers);

  const globalIndex =
    Math.round(((pessoal.overallIndex + profissional.overallIndex) / 2) * 10) / 10;
  const globalBandLabel = BAND_LABELS[getBandFromIndex(globalIndex)];

  const gap = Math.round((profissional.overallIndex - pessoal.overallIndex) * 10) / 10;
  let crossBalanceHeadline = "";
  let crossBalanceNarrative = "";

  if (gap >= 10) {
    crossBalanceHeadline = `Sustentação profissional acima da base pessoal (+${gap.toFixed(1)} pts)`;
    crossBalanceNarrative = `Seu índice profissional (${profissional.overallIndex.toFixed(1)}/100) está significativamente acima do índice pessoal (${pessoal.overallIndex.toFixed(1)}/100). Esse perfil costuma indicar alta entrega externa sustentada por esforço pessoal silencioso — cuidar de ${pessoal.focusAreas[0].name} protege sua sustentabilidade no longo prazo.`;
  } else if (gap <= -10) {
    crossBalanceHeadline = `Base pessoal mais estruturada que a expressão profissional (+${Math.abs(gap).toFixed(1)} pts)`;
    crossBalanceNarrative = `Seu índice pessoal (${pessoal.overallIndex.toFixed(1)}/100) supera seu índice profissional (${profissional.overallIndex.toFixed(1)}/100). Você já conta com recursos internos sólidos (especialmente ${pessoal.strengths[0].name}) que podem ser traduzidos com mais intencionalidade para destravar ${profissional.focusAreas[0].name} no trabalho.`;
  } else {
    crossBalanceHeadline = `Alinhamento consistente entre vivência pessoal e liderança`;
    crossBalanceNarrative = `Seus índices pessoal (${pessoal.overallIndex.toFixed(1)}/100) e profissional (${profissional.overallIndex.toFixed(1)}/100) caminham próximos, sugerindo coerência entre como você se regula na vida pessoal e como conduz relações e decisões no trabalho.`;
  }

  const crossConnections: CrossConnectionInsight[] = profissional.focusAreas.map(
    (profDim) => {
      const matchedPersonalIndex =
        PROFESSIONAL_PERSONAL_MAP[profDim.dimIndex]?.[1] ?? 0;
      const persDim = pessoal.dimensions[matchedPersonalIndex];

      let combinedState = "";
      if (profDim.index < 55 && persDim.index < 55) {
        combinedState = `Atenção dupla (${profDim.index.toFixed(1)} no profissional e ${persDim.index.toFixed(1)} no pessoal): trabalhar ambos em conjunto tende a gerar alavancagem mútua rápida.`;
      } else if (profDim.index < 55 && persDim.index >= 65) {
        combinedState = `Recurso pessoal disponível (${persDim.index.toFixed(1)}): você já pratica ${persDim.name} na esfera pessoal e pode transferir esse repertório para fortalecer ${profDim.name} (${profDim.index.toFixed(1)}).`;
      } else {
        combinedState = `Par de refinamento (${profDim.index.toFixed(1)} ↔ ${persDim.index.toFixed(1)}): vale observar como a rotina de trabalho dialoga com esse eixo pessoal sob maior demanda.`;
      }

      return {
        professionalDim: profDim,
        personalDim: persDim,
        hypothesis: `O tema profissional "${profDim.name}" (${profDim.index.toFixed(1)}/100) dialoga diretamente com "${persDim.name}" (${persDim.index.toFixed(1)}/100) da etapa pessoal.`,
        combinedState,
      };
    }
  );

  return {
    pessoal,
    profissional,
    globalIndex,
    globalBandLabel,
    crossBalanceHeadline,
    crossBalanceNarrative,
    crossConnections,
    reflection: reflections,
  };
}
