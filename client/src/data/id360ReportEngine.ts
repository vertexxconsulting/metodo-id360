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

export interface EvaluatedItem {
  id: string;
  dimIndex: number;
  itemIndex: number;
  questionNumber: number;
  text: string;
  reverse: boolean;
  rawValue: number;
   isAnswered: boolean;
  adjustedValue: number; // 1 (lowest alignment / highest friction) to 5 (highest alignment)
  rawLabel: string;
  evidenceSummary: string;
}

export interface DimensionDetailedReport {
  category: "pessoal" | "profissional";
  dimIndex: number;
  code: string;
  name: string;
  mean: number;
  index: number; // 0 to 100 rounded to 1 decimal place
  formattedIndex: string; // e.g. "46,9"
  band: ScoreBand;
  bandLabel: string;
  bandRange: string;
  answeredCount: number;
  missingCount: number;
  isComplete: boolean;
  affirmativeMean: number;
  reactiveMean: number;
  items: EvaluatedItem[];
  supportingItems: EvaluatedItem[];
  frictionItems: EvaluatedItem[];
  neutralItems: EvaluatedItem[];
  hasDivergence: boolean;
  divergenceNote: string | null;
  // Editorial sections
  simpleMeaning: string;
  patternSummary: string;
  everydayOrWorkSituation: string;
  pressureOrContextVariation: string;
  strengthOrSkillResource: string;
  teamPerceptionCheck?: string;
  reflectionQuestion: string;
  sevenDayAction: string;
  examplePhraseOrConduct?: string;
  observableIndicator: string;
  advice: string;
}

export type CrossingType =
  | "recurso_sustenta_forca"
  | "tensao_contextual"
  | "assimetria_etapas"
  | "evidencia_insuficiente";

export interface CrossDomainRow {
  id: string;
  type: CrossingType;
  typeLabel: string;
  personalDimName: string;
  personalFormattedIndex: string;
  personalIndex: number;
  professionalDimName: string;
  professionalFormattedIndex: string;
  professionalIndex: number;
  hasSufficientEvidence: boolean;
  itemEvidences: string;
  contraryEvidence: string | null;
  relationshipHypothesis: string;
  alternativeExplanation: string;
  howToVerify: string;
  fullEditorialParagraph: string;
}

export interface IntegratedPriorityPlan {
  priorityNumber: number;
  title: string;
  relatedDimensions: string;
  targetBehavior: string;
  practiceSituation: string;
  frequency: string;
  observableIndicator: string;
  feedbackMethod: string;
  evaluationCriteria: {
    days30: string;
    days60: string;
    days90: string;
  };
}

export interface StageExecutiveReport {
  category: "pessoal" | "profissional";
  overallIndex: number;
  formattedOverallIndex: string;
  overallMean: number;
  band: ScoreBand;
  bandLabel: string;
  answeredTotal: number;
  missingTotal: number;
  hasMissingData: boolean;
  missingDataNotice: string | null;
  reflectionText: string;
  hasReflection: boolean;
  reflectionNotice: string;
  executiveHeadline: string;
  executiveSummary: string;
  howToUseGuide: string;
  dimensions: DimensionDetailedReport[];
  supportPillars: DimensionDetailedReport[];
  priorityAreas: DimensionDetailedReport[];
  hasPriorityTie: boolean;
  priorityTieNote: string | null;
  plan30: string;
  plan60: string;
  plan90: string;
}

export interface FullID360EditorialReport {
  pessoal: StageExecutiveReport;
  profissional: StageExecutiveReport;
  globalIndex: number;
  formattedGlobalIndex: string;
  globalBand: ScoreBand;
  globalBandLabel: string;
  integratedHeadline: string;
  integratedExecutiveText: string;
  crossings: CrossDomainRow[];
  integratedPlan: IntegratedPriorityPlan[];
  methodologicalNote: string;
}

export const SCALE_LABELS: Record<number, string> = {
  1: "Discordo totalmente (1/5)",
  2: "Discordo (2/5)",
  3: "Neutro / Às vezes (3/5)",
  4: "Concordo (4/5)",
  5: "Concordo totalmente (5/5)",
};

export const BAND_METADATA: Record<
  ScoreBand,
  { label: string; range: string; description: string }
> = {
  ponto_forte: {
    label: "Ponto de Apoio Consolidado",
    range: "75,0 a 100,0",
    description:
      "Alta concordância orientada nos comportamentos avaliados, indicando recurso consistente no autorrelato recente.",
  },
  equilibrio: {
    label: "Em Equilíbrio Funcional",
    range: "55,0 a 74,9",
    description:
      "Base funcional estabelecida, convivendo com situações pontuais de oscilação sob pressão ou sobrecarga.",
  },
  em_desenvolvimento: {
    label: "Em Desenvolvimento",
    range: "35,0 a 54,9",
    description:
      "Presença de atritos recorrentes ou variação entre intenção e resposta prática, representando alavanca direta de evolução.",
  },
  atencao_prioritaria: {
    label: "Prioridade de Desenvolvimento",
    range: "0,0 a 34,9",
    description:
      "Frente prioritária onde as respostas indicam maior desgaste ou baixa frequência de práticas estruturadas no momento atual.",
  },
};

export function formatPtBrNumber(num: number, decimals = 1): string {
  return num.toFixed(decimals).replace(".", ",");
}

export function getScoreBand(index: number): ScoreBand {
  if (index >= 75) return "ponto_forte";
  if (index >= 55) return "equilibrio";
  if (index >= 35) return "em_desenvolvimento";
  return "atencao_prioritaria";
}

interface DimensionEditorialMeta {
  simpleMeaning: string;
  everydayContextPositive: string;
  everydayContextFriction: string;
  pressureContext: string;
  skillResource: string;
  reflectionQuestion: string;
  sevenDayAction: string;
  examplePhraseOrConduct?: string;
  observableIndicator: string;
  teamPerceptionCheck?: string;
}

const PERSONAL_DIM_META: DimensionEditorialMeta[] = [
  // 0: Identidade e autoestima
  {
    simpleMeaning:
      "Descreve como você sustenta a percepção do próprio valor, reconhece conquistas e processa críticas ou erros sem depender exclusivamente de aprovação externa.",
    everydayContextPositive:
      "No cotidiano, esse recurso aparece quando você recebe uma observação crítica ou comete um equívoco e consegue separar o ajuste necessário do seu valor como pessoa.",
    everydayContextFriction:
      "Em situações cotidianas, pode aparecer como autocrítica prolongada após um erro, comparação frequente com o desempenho alheio ou esforço contínuo para provar competência para se sentir aceito.",
    pressureContext:
      "Diante de avaliações, exposição ou feedbacks inesperados, vale observar se uma crítica pontual passa a ser lida como questionamento global da sua capacidade.",
    skillResource:
      "Prática de separação entre fato específico (o que ocorreu) e identidade pessoal (quem você é), associada ao registro objetivo de entregas e conquistas.",
    reflectionQuestion:
      "Em quais situações recentes você condicionou sua tranquilidade pessoal a um elogio ou à ausência total de críticas?",
    sevenDayAction:
      "Durante os próximos 7 dias, registre ao final do dia uma decisão ou entrega concreta bem conduzida por você e reformule por escrito uma autocrítica exagerada.",
    observableIndicator:
      "Redução de justificativas defensivas diante de feedbacks e registro semanal de conquistas próprias sem depender de validação externa.",
  },
  // 1: Regulação emocional
  {
    simpleMeaning:
      "Refere-se à capacidade de perceber sinais internos de tensão, nomear emoções em curso e escolher como responder antes de agir por impulso.",
    everydayContextPositive:
      "Aparece quando você nota o aumento da irritação ou frustração no corpo, faz uma pausa breve e preserva a clareza da conversa sem descarregar tensão em pessoas próximas.",
    everydayContextFriction:
      "Pode surgir como resposta imediata e ríspida ao ser contrariado, dificuldade de desligar mentalmente de um atrito ou transferência de estresse acumulado para o ambiente doméstico.",
    pressureContext:
      "Sob acúmulo de pequenos contratempos ou mudanças de última hora, o tempo entre o gatilho emocional e a reação verbal tende a encurtar.",
    skillResource:
      "Monitoramento precoce de sinais físicos de estresse (respiração curta, pressa em interromper) para inserir um intervalo antes de decisões ou respostas sensíveis.",
    reflectionQuestion:
      "Qual foi o sinal físico ou pensamento que antecedeu sua última reação impulsiva ou ruminação prolongada?",
    sevenDayAction:
      "Nos próximos 7 dias, aplique uma pausa consciente de 60 segundos antes de responder a qualquer mensagem ou fala que desperte contrariedade.",
    observableIndicator:
      "Capacidade de retomar o foco após contratempos em menos tempo e ausência de respostas impulsivas sob frustração.",
  },
  // 2: Segurança e confiança
  {
    simpleMeaning:
      "Avalia como você constrói confiança gradual, lida com dúvidas ou discordâncias nos vínculos e interpreta o silêncio ou distanciamento de outras pessoas.",
    everydayContextPositive:
      "No dia a dia, manifesta-se na liberdade para pedir ajuda sem se sentir diminuído e na capacidade de discordar sem receio de que a relação seja rompida.",
    everydayContextFriction:
      "Pode aparecer quando uma demora de resposta ou silêncio alheio é rapidamente interpretado como rejeição, ou quando você oculta dúvidas para não parecer vulnerável.",
    pressureContext:
      "Após uma quebra de expectativa ou em ambientes de pouca comunicação, a cautela pode se transformar em vigilância constante ou fechamento preventivo.",
    skillResource:
      "Verificação direta de fatos atuais antes de preencher lacunas de comunicação com suposições de rejeição ou deslealdade.",
    reflectionQuestion:
      "Quando alguém importante fica em silêncio ou discorda de você, qual é a primeira explicação que você costuma construir internamente?",
    sevenDayAction:
      "Nos próximos 7 dias, substitua uma suposição sobre o silêncio ou postura de alguém por uma pergunta direta, calma e objetiva.",
    observableIndicator:
      "Formulacão de pedidos claros de ajuda ou esclarecimento sem retração defensiva.",
  },
  // 3: Crenças e interpretações
  {
    simpleMeaning:
      "Mapeia a flexibilidade com que você examina suas primeiras conclusões, diferencia pensamento de fato comprovado e considera explicações alternativas.",
    everydayContextPositive:
      "Mostra-se na habilidade de suspender um julgamento precipitado quando faltam dados e de atualizar sua opinião ao receber novas evidências.",
    everydayContextFriction:
      "Costuma aparecer como antecipação do pior cenário antes de ter evidências ou conclusão rápida de que uma falha pontual se repetirá sempre.",
    pressureContext:
      "Em momentos de incerteza ou crítica, interpretações negativas iniciais podem ganhar força de verdade absoluta se não forem checadas.",
    skillResource:
      "Hábito de listar ao menos duas explicações alternativas e baseadas em fatos antes de agir sobre uma impressão negativa.",
    reflectionQuestion:
      "Qual pensamento recorrente da última semana você tratou como fato comprovado antes mesmo de verificar todas as informações?",
    sevenDayAction:
      "Nos próximos 7 dias, diante de um contratempo, escreva em duas linhas: (1) minha primeira interpretação e (2) outra explicação igualmente plausível baseada apenas nos fatos.",
    observableIndicator:
      "Verificação explícita de dados antes de concluir ou reagir a cenários adversos.",
  },
  // 4: Limites e autonomia
  {
    simpleMeaning:
      "Retrata sua clareza para expressar necessidades, negociar tempo e disponibilidade e sustentar recusas respeitosas sem culpa excessiva.",
    everydayContextPositive:
      "No cotidiano, reflete-se em dizer não a pedidos incompatíveis com suas prioridades mantendo o respeito, e em tomar decisões alinhadas aos seus valores.",
    everydayContextFriction:
      "Aparece quando você assume compromissos que o sobrecarregam para evitar desagradar, adia posicionamentos diante de possível discordância ou sente culpa intensa ao se priorizar.",
    pressureContext:
      "Quando pessoas próximas demonstram insatisfação ou urgência, o receio de conflito pode levar à concessão automática dos seus limites de agenda e energia.",
    skillResource:
      "Comunicação de limites em três passos: reconhecimento do pedido, explicitação objetiva da sua disponibilidade real e proposta de alternativa viável.",
    reflectionQuestion:
      "Qual pedido recente você aceitou dizendo 'sim' por fora, mas sentindo sobrecarga ou contrariedade por dentro?",
    sevenDayAction:
      "Nos próximos 7 dias, pratique ao menos uma negociação clara de prazo ou recusa respeitosa sem usar justificativas longas ou pedir desculpas excessivas.",
    observableIndicator:
      "Cumprimento das prioridades próprias na agenda semanal com redução de compromissos assumidos apenas por receio de desagradar.",
  },
  // 5: Vínculos e pertencimento
  {
    simpleMeaning:
      "Aborda como você constrói conexão e pertencimento em grupos e relações mantendo sua autenticidade mesmo diante de diferenças de opinião.",
    everydayContextPositive:
      "Expressa-se na capacidade de conviver com perfis diversos, reconhecer qualidades nas pessoas próximas e comunicar necessidades afetivas com clareza.",
    everydayContextFriction:
      "Pode se manifestar como adaptação excessiva do próprio comportamento para ser aceito, sensação de não pertencimento ou afastamento imediato após uma divergência.",
    pressureContext:
      "Em grupos novos ou ambientes com opiniões fortes, pode surgir a tensão entre agradar a todos para pertencer ou se isolar preventivamente.",
    skillResource:
      "Sustentação da própria perspectiva em conversas de grupo combinada ao interesse genuíno pelo ponto de vista do outro.",
    reflectionQuestion:
      "Em quais relações ou grupos você sente que precisa editar excessivamente quem é para se sentir incluído?",
    sevenDayAction:
      "Nos próximos 7 dias, inicie uma conversa de conexão genuína com alguém importante expressando uma opinião ou necessidade própria com naturalidade.",
    observableIndicator:
      "Manutenção do diálogo após divergências pontuais sem retraimento automático ou adaptação forçada.",
  },
  // 6: Controle e flexibilidade
  {
    simpleMeaning:
      "Indica como você equilibra planejamento e adaptação diante de imprevistos, maneiras diferentes de executar tarefas e questões fora do seu alcance.",
    everydayContextPositive:
      "Aparece na serenidade para ajustar rotas quando o contexto muda, descansar mesmo com pendências normais e aceitar que outros façam tarefas de um jeito diferente.",
    everydayContextFriction:
      "Surge como necessidade de supervisionar cada detalhe para se sentir seguro, frustração desproporcional com pequenos erros ou dificuldade de descansar enquanto houver algo pendente.",
    pressureContext:
      "Diante de prazos curtos ou incertezas, a busca por segurança tende a aumentar a rigidez com detalhes e a intolerância a métodos diferentes do seu.",
    skillResource:
      "Classificação prática das demandas entre o que está sob sua ação direta, o que pode ser influenciado e o que foge ao seu controle.",
    reflectionQuestion:
      "Qual detalhe ou pendência recente consumiu sua energia de descanso mesmo sem depender da sua ação naquele momento?",
    sevenDayAction:
      "Nos próximos 7 dias, escolha uma atividade compartilhada para não intervir na forma de execução alheia, focando apenas no resultado combinado.",
    observableIndicator:
      "Preservação dos períodos de descanso mesmo com atividades em andamento e menor intervenção em detalhes secundários.",
  },
  // 7: Propósito e valores
  {
    simpleMeaning:
      "Reflete a clareza sobre os valores que orientam suas escolhas e a coerência entre suas prioridades internas e sua rotina prática.",
    everydayContextPositive:
      "Manifesta-se quando suas metas semanais têm sentido próprio e sua motivação não depende exclusivamente de aplauso externo ou cobrança por resultados.",
    everydayContextFriction:
      "Pode aparecer como sensação de correr atrás apenas de expectativas alheias, abrir mão de valores importantes por aprovação ou medir o próprio valor apenas por entregas.",
    pressureContext:
      "Sob alta demanda de trabalho ou pressão social por desempenho, prioridades pessoais essenciais tendem a ser sucessivamente adiadas.",
    skillResource:
      "Alinhamento semanal de agenda com três valores inegociáveis traduzidos em compromissos concretos.",
    reflectionQuestion:
      "Se você retirasse a expectativa de aprovação externa, quais das suas prioridades atuais continuariam ocupando o primeiro lugar na sua agenda?",
    sevenDayAction:
      "Nos próximos 7 dias, defina um valor pessoal central e reserve um bloco fixo na agenda para uma ação concreta que o expresse.",
    observableIndicator:
      "Presença semanal de decisões e blocos de tempo dedicados às prioridades próprias, independentemente de cobrança externa.",
  },
];

const PROFESSIONAL_DIM_META: DimensionEditorialMeta[] = [
  // 0: Comunicação assertiva
  {
    simpleMeaning:
      "Avalia a clareza ao alinhar expectativas, a escuta diante de visões divergentes, a entrega de feedbacks específicos e a firmeza para conduzir conversas difíceis.",
    everydayContextPositive:
      "No trabalho, aparece quando você explicita critérios antes da execução, confirma o entendimento com a equipe e aborda desalinhamentos com respeito e objetividade.",
    everydayContextFriction:
      "Pode aparecer ao adiar conversas necessárias por receio da reação alheia, aceitar demandas inviáveis sem negociar prazo ou adotar tom ríspido/indireto sob pressão.",
    pressureContext:
      "Em fechamentos críticos ou cobranças simultâneas, a comunicação corre o risco de oscilar entre o silêncio evitativo e a cobrança abrupta.",
    skillResource:
      "Estruturação de alinhamentos e feedbacks com base em fatos observáveis, impacto na entrega e combinado explícito de próximo passo.",
    teamPerceptionCheck:
      "Verifique com a equipe se os critérios de prioridade e os feedbacks estão chegando com clareza e no momento oportuno.",
    reflectionQuestion:
      "Qual alinhamento ou conversa necessária no trabalho você vem adiando pelo desconforto da possível reação?",
    sevenDayAction:
      "Nos próximos 7 dias, conduza um alinhamento pendente utilizando a estrutura: fato observado, impacto no trabalho e expectativa clara para a próxima entrega.",
    examplePhraseOrConduct:
      "“Quero alinhar nossa entrega de sexta-feira: observei que a etapa X atrasou dois dias. Qual obstáculo precisamos remover hoje para garantir o padrão combinado?”",
    observableIndicator:
      "Confirmação explícita do entendimento ao final das reuniões e redução de retrabalho por falha de alinhamento.",
  },
  // 1: Delegação e autonomia
  {
    simpleMeaning:
      "Mapeia como você distribui responsabilidades com critérios claros de resultado, calibra a autonomia conforme a maturidade da equipe e acompanha sem microgerenciar.",
    everydayContextPositive:
      "Aparece ao delegar definindo o resultado esperado, o nível de autonomia e pontos programados de checagem, permitindo que a equipe desenvolva capacidade decisória.",
    everydayContextFriction:
      "Surge quando você prefere executar sozinho para evitar erros, acompanha detalhes operacionais que caberiam ao time ou retoma tarefas delegadas antes do prazo.",
    pressureContext:
      "Em entregas de alta visibilidade ou prazos apertados, a tendência natural sob tensão é retomar a execução em vez de renegociar um ponto de acompanhamento.",
    skillResource:
      "Delegação estruturada com definição prévia de escopo, margem de decisão autônoma e checkpoints agendados.",
    teamPerceptionCheck:
      "Vale colher feedback com os liderados sobre o quanto sentem clareza de escopo e espaço real para decidir sem intervenção precoce.",
    reflectionQuestion:
      "Nas últimas duas semanas, qual tarefa você executou ou retomou pessoalmente que poderia ter desenvolvido um membro da equipe com um checkpoint adequado?",
    sevenDayAction:
      "Nos próximos 7 dias, delegue uma entrega relevante definindo explicitamente: (1) resultado esperado, (2) o que a pessoa pode decidir sozinha e (3) uma única data intermediária de revisão.",
    examplePhraseOrConduct:
      "“O objetivo desta entrega é X até quinta-feira. Você tem autonomia para definir o formato; vamos fazer um único checkpoint de 15 minutos na terça às 14h.”",
    observableIndicator:
      "Entregas concluídas pela equipe com acompanhamento apenas nos checkpoints combinados, sem retomada operacional pelo líder.",
  },
  // 2: Gestão de conflitos
  {
    simpleMeaning:
      "Descreve sua capacidade de abordar divergências precocemente, ouvir as partes com imparcialidade, evitar a personalização do atrito e firmar acordos verificáveis.",
    everydayContextPositive:
      "Manifesta-se ao tratar tensões enquanto ainda são pequenas, separar interesses profissionais de disputas pessoais e acompanhar os acordos firmados após a mediação.",
    everydayContextFriction:
      "Pode surgir ao ignorar comportamentos inadequados para manter uma harmonia aparente, tomar partido sem ouvir todos os lados ou transformar discordâncias técnicas em embate pessoal.",
    pressureContext:
      "Quando metas estão ameaçadas ou há desgaste acumulado entre áreas, atritos não mediados tendem a travar a colaboração ou escalar rapidamente.",
    skillResource:
      "Mediação orientada a critérios objetivos: escuta bilateral sem julgamento prévio, identificação do objetivo comum e registro de compromissos práticos.",
    teamPerceptionCheck:
      "Consulte a equipe sobre o quanto percebem imparcialidade e resolução efetiva quando surgem divergências entre colegas ou áreas.",
    reflectionQuestion:
      "Qual atrito ou comportamento inadequado na equipe está sendo tolerado em silêncio em nome de uma harmonia superficial?",
    sevenDayAction:
      "Nos próximos 7 dias, aborde uma divergência em aberto ouvindo individualmente os fatos e concluindo com um combinado verificável por ambas as partes.",
    examplePhraseOrConduct:
      "“Temos duas visões diferentes sobre como priorizar este projeto. Vamos listar os critérios técnicos de cada opção e fechar um acordo que ambos sustentem.”",
    observableIndicator:
      "Redução do tempo entre o surgimento de um impasse e a definição de um acordo formalizado com acompanhamento.",
  },
  // 3: Decisões sob pressão
  {
    simpleMeaning:
      "Retrata como você prioriza com base em riscos e dados, comunica critérios e incertezas com transparência e mantém a clareza das orientações em cenários críticos.",
    everydayContextPositive:
      "Aparece na distinção entre urgência real e pressão percebida, na busca pelos fatos essenciais antes de agir e na serenidade para revisar decisões diante de novos dados.",
    everydayContextFriction:
      "Mostra-se quando a urgência leva a decisões precipitadas sem checar dados básicos, paralisia por receio de responsabilização ou busca por culpados antes de analisar causas.",
    pressureContext:
      "Diante de imprevistos graves ou cobrança executiva, a tensão pessoal pode contaminar o tom das orientações e obscurecer os critérios de prioridade.",
    skillResource:
      "Protocolo rápido de decisão sob pressão: separar urgência real de ruído, explicitar o critério adotado, declarar o que ainda é incerto e definir gatilho de revisão.",
    teamPerceptionCheck:
      "Verifique com o time se, em dias de alta pressão, as prioridades comunicadas permanecem claras ou se geram sensação de mudança brusca de direção.",
    reflectionQuestion:
      "Na última situação de urgência no trabalho, sua primeira reação foi investigar a causa e os riscos ou buscar rapidamente quem errou?",
    sevenDayAction:
      "Nos próximos 7 dias, ao tomar uma decisão urgente, comunique explicitamente à equipe quais dados embasaram a escolha e em que condição ela será revisada.",
    examplePhraseOrConduct:
      "“Diante do prazo de hoje, vamos priorizar a frente A para mitigar o risco principal. Amanhã às 10h revisaremos os dados da frente B com calma.”",
    observableIndicator:
      "Decisões críticas comunicadas com critério explícito de prioridade e prazo definido para revisão de impacto.",
  },
  // 4: Influência e motivação
  {
    simpleMeaning:
      "Avalia como você mobiliza a equipe conectando entregas a um propósito maior, reconhecendo contribuições de forma específica e acompanhando a energia do time.",
    everydayContextPositive:
      "Expressa-se quando você explica o porquê por trás das metas, celebra avanços concretos sem omitir ajustes necessários e adapta a comunicação ao perfil de cada pessoa.",
    everydayContextFriction:
      "Aparece quando a gestão se apoia quase exclusivamente em cobrança ou autoridade formal, sem explicar o propósito das demandas ou perceber sinais de desmotivação.",
    pressureContext:
      "Em períodos de rotina intensa, o foco exclusivo em prazos pode substituir o reconhecimento específico e esvaziar o senso de propósito da equipe.",
    skillResource:
      "Conexão sistemática entre tarefa e impacto, aliada ao reconhecimento específico de comportamentos e entregas de valor.",
    teamPerceptionCheck:
      "Peça retorno à equipe sobre o quanto compreendem o impacto do seu trabalho nos objetivos maiores e o quanto se sentem reconhecidos por entregas concretas.",
    reflectionQuestion:
      "Com que frequência suas interações recentes com a equipe foram dedicadas a explicar propósito e reconhecer avanços, em comparação a apenas cobrar prazos?",
    sevenDayAction:
      "Nos próximos 7 dias, faça dois reconhecimentos específicos a membros da equipe descrevendo a ação realizada e o impacto positivo gerado no resultado coletivo.",
    examplePhraseOrConduct:
      "“Sua organização dos dados na reunião de ontem permitiu que antecipássemos a decisão do cliente em uma semana.Obrigado pela precisão.”",
    observableIndicator:
      "Realização semanal de reconhecimentos específicos e explicitação do propósito ao iniciar novas demandas.",
  },
  // 5: Gestão de pessoas
  {
    simpleMeaning:
      "Refere-se à regularidade e qualidade do acompanhamento de desempenho, clareza de responsabilidades, distribuição justa de oportunidades e responsabilização por acordos.",
    everydayContextPositive:
      "No cotidiano de gestão, aparece em rituais regulares de 1:1, orientações práticas de melhoria e cobrança justa e previsível sobre combinados firmados.",
    everydayContextFriction:
      "Surge quando o acompanhamento só ocorre após um problema grave, erros são corrigidos sem esclarecer expectativas futuras ou avaliações se baseiam em impressões momentâneas.",
    pressureContext:
      "Quando a operação consome toda a agenda, as conversas de desenvolvimento são as primeiras a serem canceladas, tornando a gestão puramente corretiva.",
    skillResource:
      "Rituais curtos e previsíveis de acompanhamento individual (1:1) com registro de responsabilidades, apoio necessário e critérios objetivos de evolução.",
    teamPerceptionCheck:
      "Confirme com cada liderado se há clareza sobre o que é esperado do seu desempenho atual e quais são seus próximos passos de desenvolvimento.",
    reflectionQuestion:
      "Seus liderados sabem hoje, com base em critérios claros e conversas recentes, como o desempenho deles está sendo avaliado?",
    sevenDayAction:
      "Nos próximos 7 dias, realize uma conversa individual de desenvolvimento com um membro da equipe e formalize um acordo observável de evolução.",
    examplePhraseOrConduct:
      "“Em nosso acompanhamento de hoje, quero revisar o combinado da quinzena passada, ouvir onde você precisa de suporte e definir uma meta prática para as próximas duas semanas.”",
    observableIndicator:
      "Manutenção regular das conversas de acompanhamento na agenda com acordos de desempenho registrados.",
  },
  // 6: Adaptabilidade
  {
    simpleMeaning:
      "Mapeia sua abertura para revisar processos diante de evidências, estimular experimentação segura, acolher questionamentos sem defensividade e aprender com erros.",
    everydayContextPositive:
      "Mostra-se quando você convida a equipe a propor melhorias, testa novos métodos de forma controlada e solicita feedback ativo sobre sua própria liderança.",
    everydayContextFriction:
      "Aparece como resistência a mudanças mesmo diante de dados favoráveis, leitura de questionamentos como ameaça à autoridade ou rigidez para alterar um plano já decidido.",
    pressureContext:
      "Diante de metas desafiadoras ou insegurança com novidades, pode surgir o impulso de fechar espaço para questionamentos e repetir métodos antigos por sensação de controle.",
    skillResource:
      "Ciclos curtos de experimentação segura: testar uma melhoria em escala reduzida, medir o resultado com a equipe e decidir pela adoção ou ajuste.",
    teamPerceptionCheck:
      "Pergunte à equipe o quanto sentem abertura real para questionar um processo atual ou sugerir um método diferente sem receio de reação defensiva.",
    reflectionQuestion:
      "Como você reagiu internamente e externamente da última vez que alguém da equipe questionou uma decisão ou processo criado por você?",
    sevenDayAction:
      "Nos próximos 7 dias, peça uma sugestão concreta de melhoria de processo à equipe e defina um teste pequeno e seguro para validar a ideia.",
    examplePhraseOrConduct:
      "“Qual etapa do nosso fluxo atual está gerando mais atrito desnecessário? Vamos escolher uma melhoria e testá-la durante a próxima semana.”",
    observableIndicator:
      "Implementação de experimentos sugeridos pela equipe e solicitação periódica de feedback sobre a condução da liderança.",
  },
  // 7: Liderança e cultura
  {
    simpleMeaning:
      "Reflete a construção de um ambiente de segurança psicológica, coerência entre discurso e prática, escuta a diferentes níveis de experiência e responsabilidade pelos próprios erros.",
    everydayContextPositive:
      "Expressa-se quando problemas podem ser relatados sem humilhação, critérios de respeito valem igualmente para todos e você assume publicamente sua parcela nos ajustes.",
    everydayContextFriction:
      "Surge quando erros são repreendidos de modo que inibe a equipe de falar, sugestões de pessoas menos experientes são descartadas ou a tolerância a falhas varia conforme a pessoa.",
    pressureContext:
      "Em momentos de falha coletiva ou cobrança externa, a cultura é testada pela coerência do líder entre assumir responsabilidade ou expor a equipe.",
    skillResource:
      "Exemplo ético e segurança psicológica: tratar o relato precoce de riscos como contribuição valiosa e demonstrar vulnerabilidade madura ao reconhecer próprios ajustes.",
    teamPerceptionCheck:
      "Observe e consulte se todas as vozes — inclusive as mais novas — participam nas reuniões e se a equipe relata problemas cedo ou tenta escondê-los.",
    reflectionQuestion:
      "A forma como você reagiu ao último erro relatado pela equipe aumentou ou diminuiu a chance de lhe trazerem um risco cedo da próxima vez?",
    sevenDayAction:
      "Nos próximos 7 dias, em uma reunião de equipe, convide explicitamente a visão de pessoas menos experientes e reconheça um aprendizado ou ajuste próprio.",
    examplePhraseOrConduct:
      "“Agradeço por trazerem esse risco agora enquanto podemos agir. Eu também subestimei o prazo inicial desta etapa; vamos reajustar o plano juntos.”",
    observableIndicator:
      "Aumento na antecipação espontânea de riscos e problemas pela equipe durante os rituais semanais.",
  },
];

function formatItemCitation(item: EvaluatedItem): string {
  const polarityNote = item.reverse ? "item invertido" : "item direto";
  return `Item ${item.questionNumber} (${polarityNote}, nota marcada ${item.rawValue}/5): "${item.text}"`;
}

export function evaluateDimensionDetailed(
  category: "pessoal" | "profissional",
  dimIndex: number,
  answers: Record<string, number>
): DimensionDetailedReport {
  const dim = BANK[category][dimIndex];
  const meta =
    category === "pessoal"
      ? PERSONAL_DIM_META[dimIndex]
      : PROFESSIONAL_DIM_META[dimIndex];
  const adviceList = category === "pessoal" ? ADVICE_PESSOAL : ADVICE_PROFISSIONAL;
  const codePrefix = category === "pessoal" ? "P" : "L";
  const code = `${codePrefix}0${dimIndex + 1}`;

  const items: EvaluatedItem[] = [];
  const affirmativeVals: number[] = [];
  const reactiveVals: number[] = [];
  let answeredCount = 0;

  dim.items.forEach((item, ii) => {
    const id = `${dimIndex}-${ii}`;
    const raw = answers[id];
    const isAnswered = raw !== undefined && raw >= 1 && raw <= 5;
    if (isAnswered) answeredCount++;

    const effectiveRaw = isAnswered ? raw : 3;
    const adjusted = item.reverse ? 6 - effectiveRaw : effectiveRaw;

    if (item.reverse) {
      reactiveVals.push(adjusted);
    } else {
      affirmativeVals.push(adjusted);
    }

    let evidenceSummary = "";
    if (!isAnswered) {
      evidenceSummary = `Item ${dimIndex * 8 + ii + 1} (não respondido, considerado neutro 3/5): "${item.text}"`;
    } else if (adjusted >= 4) {
      evidenceSummary = item.reverse
        ? `Item ${dimIndex * 8 + ii + 1} (discordou ${effectiveRaw}/5 de comportamento limitante): "${item.text}"`
        : `Item ${dimIndex * 8 + ii + 1} (concordou ${effectiveRaw}/5 com prática construtiva): "${item.text}"`;
    } else if (adjusted <= 2) {
      evidenceSummary = item.reverse
        ? `Item ${dimIndex * 8 + ii + 1} (relatou ocorrência ${effectiveRaw}/5 em ponto de tensão): "${item.text}"`
        : `Item ${dimIndex * 8 + ii + 1} (indicou baixa frequência ${effectiveRaw}/5 na prática): "${item.text}"`;
    } else {
      evidenceSummary = `Item ${dimIndex * 8 + ii + 1} (resposta intermediária ${effectiveRaw}/5): "${item.text}"`;
    }

    items.push({
      id,
      dimIndex,
      itemIndex: ii,
      questionNumber: dimIndex * 8 + ii + 1,
      text: item.text,
      reverse: item.reverse,
      rawValue: effectiveRaw,
      isAnswered,
      adjustedValue: adjusted,
      rawLabel: isAnswered ? SCALE_LABELS[effectiveRaw] : "Sem resposta (neutro 3/5)",
      evidenceSummary,
    });
  });

  const missingCount = dim.items.length - answeredCount;
  const mean =
    items.reduce((acc, it) => acc + it.adjustedValue, 0) / items.length;
  const index = Math.round((mean - 1) * 25 * 10) / 10;
  const formattedIndex = formatPtBrNumber(index, 1);
  const band = getScoreBand(index);
  const bandInfo = BAND_METADATA[band];

  const affirmativeMean =
    Math.round(
      (affirmativeVals.reduce((a, b) => a + b, 0) /
        Math.max(1, affirmativeVals.length)) *
        10
    ) / 10;
  const reactiveMean =
    Math.round(
      (reactiveVals.reduce((a, b) => a + b, 0) /
        Math.max(1, reactiveVals.length)) *
        10
    ) / 10;

  // Sort items for evidence selection
  const supportingItems = [...items]
    .filter((i) => i.isAnswered && i.adjustedValue >= 4)
    .sort((a, b) => b.adjustedValue - a.adjustedValue || a.itemIndex - b.itemIndex);

  const frictionItems = [...items]
    .filter((i) => i.isAnswered && i.adjustedValue <= 2)
    .sort((a, b) => a.adjustedValue - b.adjustedValue || a.itemIndex - b.itemIndex);

  const neutralItems = [...items].filter(
    (i) => !i.isAnswered || i.adjustedValue === 3
  );

  // Detect intra-dimension divergence ONLY when items actually sustain both sides:
  // At least one strong positive item (adjusted >= 4) AND at least one strong friction item (adjusted <= 2)
  const hasDivergence = supportingItems.length > 0 && frictionItems.length > 0;
  let divergenceNote: string | null = null;

  if (hasDivergence) {
    const topSupport = supportingItems[0];
    const topFriction = frictionItems[0];
    divergenceNote = `A média desta dimensão (${formattedIndex}/100) reúne respostas em direções distintas que merecem leitura separada: por um lado, você demonstra recurso em "${topSupport.text}" (nota ${topSupport.rawValue}/5); por outro, relata dificuldade específica em "${topFriction.text}" (nota ${topFriction.rawValue}/5).`;
  }

  // Pattern summary grounded in actual items
  let patternSummary = "";
  if (answeredCount === 0) {
    patternSummary =
      "Nenhum item desta dimensão foi respondido; o índice reflete o valor neutro padrão (50,0/100) e requer preenchimento para interpretação individualizada.";
  } else if (supportingItems.length >= 6 && frictionItems.length === 0) {
    patternSummary = `Padrão altamente consistente (${supportingItems.length} de 8 itens em faixa de força). Destaque para ${formatItemCitation(supportingItems[0])}${supportingItems[1] ? ` e ${formatItemCitation(supportingItems[1])}` : ""}.`;
  } else if (hasDivergence) {
    patternSummary = `${divergenceNote} Além disso, a média nos itens diretos foi ${formatPtBrNumber(affirmativeMean)}/5 e no controle de itens invertidos foi ${formatPtBrNumber(reactiveMean)}/5.`;
  } else if (frictionItems.length > 0) {
    patternSummary = `As respostas apontam pontos concretos de atrito em ${frictionItems.length} de 8 afirmações, especialmente em ${formatItemCitation(frictionItems[0])}${frictionItems[1] ? ` e ${formatItemCitation(frictionItems[1])}` : ""}.`;
  } else {
    patternSummary = `Predomínio de respostas intermediárias (3/5) ao longo dos 8 itens, indicando que os comportamentos de ${dim.name} oscilam conforme a demanda do contexto.`;
  }

  const everydayOrWorkSituation =
    index >= 65
      ? meta.everydayContextPositive
      : hasDivergence
        ? `${meta.everydayContextPositive} Contudo, ${meta.everydayContextFriction.charAt(0).toLowerCase()}${meta.everydayContextFriction.slice(1)}`
        : meta.everydayContextFriction;

  let pressureOrContextVariation = "";
  if (frictionItems.length > 0 || reactiveMean < affirmativeMean - 0.5) {
    const reactiveFriction =
      frictionItems.find((i) => i.reverse) ||
      frictionItems[0] ||
      neutralItems.find((i) => i.reverse) ||
      items.find((i) => i.reverse) ||
      items[0];
    pressureOrContextVariation = `${meta.pressureContext} Essa variação é sustentada nas suas respostas por ${formatItemCitation(reactiveFriction)}.`;
  } else if (index >= 75) {
    pressureOrContextVariation = `Seus itens invertidos mantiveram média elevada (${formatPtBrNumber(reactiveMean)}/5), indicando boa estabilidade mesmo sob pressão. Ainda assim, em cenários de sobrecarga atípica, vale monitorar para que essa força não gere cobrança excessiva sobre si mesmo ou sobre o entorno.`;
  } else {
    pressureOrContextVariation = `${meta.pressureContext} Como suas respostas concentraram-se na faixa intermediária, a estabilidade desse comportamento depende diretamente do nível de clareza e suporte do ambiente.`;
  }

  let strengthOrSkillResource = "";
  if (supportingItems.length > 0) {
    strengthOrSkillResource = `Recurso já demonstrado: você já conta com base prática evidenciada em "${supportingItems[0].text}" (nota ${supportingItems[0].rawValue}/5). Habilidade complementar para praticar: ${meta.skillResource}`;
  } else {
    strengthOrSkillResource = `Habilidade prioritária para praticar: ${meta.skillResource}`;
  }

  return {
    category,
    dimIndex,
    code,
    name: dim.name,
    mean,
    index,
    formattedIndex,
    band,
    bandLabel: bandInfo.label,
    bandRange: bandInfo.range,
    answeredCount,
    missingCount,
    isComplete: answeredCount === dim.items.length,
    affirmativeMean,
    reactiveMean,
    items,
    supportingItems,
    frictionItems,
    neutralItems,
    hasDivergence,
    divergenceNote,
    simpleMeaning: meta.simpleMeaning,
    patternSummary,
    everydayOrWorkSituation,
    pressureOrContextVariation,
    strengthOrSkillResource,
    teamPerceptionCheck: meta.teamPerceptionCheck,
    reflectionQuestion: meta.reflectionQuestion,
    sevenDayAction: meta.sevenDayAction,
    examplePhraseOrConduct: meta.examplePhraseOrConduct,
    observableIndicator: meta.observableIndicator,
    advice: adviceList[dimIndex],
  };
}

export function buildStageExecutiveReport(
  category: "pessoal" | "profissional",
  answers: Record<string, number>,
  reflectionRaw?: string
): StageExecutiveReport {
  const dimensions = BANK[category].map((_, di) =>
    evaluateDimensionDetailed(category, di, answers)
  );

  const answeredTotal = dimensions.reduce((acc, d) => acc + d.answeredCount, 0);
  const missingTotal = 64 - answeredTotal;
  const hasMissingData = missingTotal > 0;
  const missingDataNotice = hasMissingData
    ? `Atenção: ${missingTotal} de 64 afirmações desta etapa não foram respondidas e receberam valor neutro padrão (3/5). Para precisão integral, recomenda-se responder todos os 64 itens.`
    : null;

  const reflectionText = (reflectionRaw || "").trim();
  const hasReflection = reflectionText.length > 0;
  const reflectionNotice = hasReflection
    ? reflectionText
    : "Nenhuma situação ou reflexão aberta foi registrada pelo participante nesta etapa. A leitura baseia-se exclusivamente nos 64 itens objetivos respondidos.";

  const overallMean =
    dimensions.reduce((acc, d) => acc + d.mean, 0) / dimensions.length;
  const overallIndex =
    Math.round(
      (dimensions.reduce((acc, d) => acc + d.index, 0) / dimensions.length) * 10
    ) / 10;
  const formattedOverallIndex = formatPtBrNumber(overallIndex, 1);
  const band = getScoreBand(overallIndex);
  const bandLabel = BAND_METADATA[band].label;

  // Deterministic ordering for strengths (descending) and priorities (ascending)
  // Tie-breaker for priorities: lower index -> more frictionItems -> lower reactiveMean -> original dimIndex
  const sortedForPriorities = [...dimensions].sort((a, b) => {
    if (a.index !== b.index) return a.index - b.index;
    if (b.frictionItems.length !== a.frictionItems.length) {
      return b.frictionItems.length - a.frictionItems.length;
    }
    if (a.reactiveMean !== b.reactiveMean) {
      return a.reactiveMean - b.reactiveMean;
    }
    return a.dimIndex - b.dimIndex;
  });

  const sortedForStrengths = [...dimensions].sort((a, b) => {
    if (b.index !== a.index) return b.index - a.index;
    if (b.supportingItems.length !== a.supportingItems.length) {
      return b.supportingItems.length - a.supportingItems.length;
    }
    return a.dimIndex - b.dimIndex;
  });

  const supportPillars = sortedForStrengths.slice(0, 2);
  const priorityAreas = sortedForPriorities.slice(0, 2);

  // Check if there is a tie at the 2nd priority cutoff or between 1st and 2nd priorities
  const lowestScore = sortedForPriorities[0].index;
  const secondLowestScore = sortedForPriorities[1].index;
  const thirdLowestScore = sortedForPriorities[2].index;
  const tiedAtBottom = dimensions.filter(
    (d) => d.index === lowestScore || d.index === secondLowestScore
  );
  const hasPriorityTie =
    lowestScore === secondLowestScore || secondLowestScore === thirdLowestScore;

  let priorityTieNote: string | null = null;
  if (hasPriorityTie) {
    const tiedNames = tiedAtBottom
      .map((d) => `${d.name} (${d.formattedIndex}/100)`)
      .join(", ");
    priorityTieNote = `Nota sobre empate de índices: observou-se empate numérico entre dimensões na faixa de prioridade (${tiedNames}). A seleção de ${priorityAreas[0].name} e ${priorityAreas[1].name} utilizou como critério técnico de desempate a maior concentração de itens com atrito direto (notas 1 ou 2 após inversão) e a menor média nos itens de controle de reatividade.`;
  }

  const isPessoal = category === "pessoal";
  const stageLabel = isPessoal ? "Pessoal" : "Profissional e de Liderança";

  const executiveHeadline = isPessoal
    ? `Síntese Executiva Pessoal · Índice Geral ${formattedOverallIndex}/100 (${bandLabel})`
    : `Síntese Executiva de Liderança · Índice Geral ${formattedOverallIndex}/100 (${bandLabel})`;

  const divergentDims = dimensions.filter((d) => d.hasDivergence);
  const divergenceSummary =
    divergentDims.length > 0
      ? ` Observam-se ainda ${divergentDims.length} dimensão(ões) com respostas internas divergentes (${divergentDims.map((d) => d.name).join(", ")}), indicando comportamentos que funcionam bem em condições normais mas oscilam em recortes específicos.`
      : "";

  const executiveSummary = isPessoal
    ? `Na Etapa Pessoal (64 afirmações distribuídas em 8 dimensões), seu índice descritivo global foi de ${formattedOverallIndex}/100. Seus principais pontos de apoio atuais encontram-se em ${supportPillars[0].name} (${supportPillars[0].formattedIndex}/100) e ${supportPillars[1].name} (${supportPillars[1].formattedIndex}/100), que funcionam como base de estabilidade. Em contrapartida, as dimensões com maior oportunidade de desenvolvimento prático são ${priorityAreas[0].name} (${priorityAreas[0].formattedIndex}/100) e ${priorityAreas[1].name} (${priorityAreas[1].formattedIndex}/100).${divergenceSummary}`
    : `Na Etapa Profissional e de Liderança (64 afirmações em 8 dimensões), seu índice descritivo global foi de ${formattedOverallIndex}/100. Sua percepção de liderança apoia-se sobretudo em ${supportPillars[0].name} (${supportPillars[0].formattedIndex}/100) e ${supportPillars[1].name} (${supportPillars[1].formattedIndex}/100). O maior retorno de desenvolvimento nos próximos ciclos está concentrado em ${priorityAreas[0].name} (${priorityAreas[0].formattedIndex}/100) e ${priorityAreas[1].name} (${priorityAreas[1].formattedIndex}/100).${divergenceSummary}`;

  const howToUseGuide = isPessoal
    ? "Como utilizar esta devolutiva pessoal: (1) Leia os índices na escala própria do ID360 (0 a 100) como retrato descritivo do seu momento nos últimos 90 dias, não como rótulo fixo ou diagnóstico clínico; (2) Apoie-se deliberadamente nas suas duas forças consolidadas ao enfrentar situações de estresse; (3) Escolha apenas uma ou duas ações de 7 dias das dimensões prioritárias para experimentar na rotina real."
    : "Como utilizar esta devolutiva de liderança: (1) Utilize suas forças identificadas como alavanca consciente de gestão, observando as condições em que o uso excessivo pode exigir calibração; (2) Trate a percepção da equipe como hipótese a ser validada por meio de pedidos objetivos de feedback; (3) Aplique as frases-modelo e indicadores observáveis nas prioridades selecionadas durante os próximos 30, 60 e 90 dias.";

  const p1 = priorityAreas[0];
  const p2 = priorityAreas[1];
  const s1 = supportPillars[0];

  const plan30 = isPessoal
    ? `Foco em ${p1.name} (${p1.formattedIndex}/100): execute a ação de 7 dias ("${p1.sevenDayAction}") ao longo de quatro semanas, registrando situações concretas ligadas ao item "${p1.frictionItems[0]?.text ?? p1.items[0].text}".`
    : `Foco em ${p1.name} (${p1.formattedIndex}/100): aplique na rotina a prática "${p1.sevenDayAction}" usando como indicador "${p1.observableIndicator}".`;

  const plan60 = isPessoal
    ? `Integração com ${p2.name} (${p2.formattedIndex}/100): apoie-se no seu recurso de ${s1.name} (${s1.formattedIndex}/100) para sustentar a prática "${p2.sevenDayAction}" e peça percepção a uma pessoa de confiança.`
    : `Expansão para ${p2.name} (${p2.formattedIndex}/100): incorpore o combinado "${p2.examplePhraseOrConduct ?? p2.advice}" e colha feedback estruturado da equipe sobre clareza e autonomia.`;

  const plan90 = isPessoal
    ? `Consolidação do ciclo de 90 dias em ${p1.name} e ${p2.name}: avalie a redução de atritos nos indicadores observáveis ("${p1.observableIndicator}") e refaça a leitura das prioridades.`
    : `Consolidação de liderança em ${p1.name} e ${p2.name}: institucionalize os acordos nos rituais da equipe, compare os indicadores de 90 dias e ajuste o próximo ciclo de desenvolvimento.`;

  return {
    category,
    overallIndex,
    formattedOverallIndex,
    overallMean,
    band,
    bandLabel,
    answeredTotal,
    missingTotal,
    hasMissingData,
    missingDataNotice,
    reflectionText,
    hasReflection,
    reflectionNotice,
    executiveHeadline,
    executiveSummary,
    howToUseGuide,
    dimensions,
    supportPillars,
    priorityAreas,
    hasPriorityTie,
    priorityTieNote,
    plan30,
    plan60,
    plan90,
  };
}

export function buildCrossDomainInsights(
  pessoal: StageExecutiveReport,
  profissional: StageExecutiveReport
): CrossDomainRow[] {
  const rows: CrossDomainRow[] = [];
  const usedPairs = new Set<string>();

  const addPairRow = (
    persDim: DimensionDetailedReport,
    profDim: DimensionDetailedReport,
    forcedType?: CrossingType
  ) => {
    const key = `${persDim.dimIndex}-${profDim.dimIndex}`;
    if (usedPairs.has(key) || rows.length >= 4) return;
    usedPairs.add(key);

    const persSupport = persDim.supportingItems[0];
    const persFriction = persDim.frictionItems[0];
    const profSupport = profDim.supportingItems[0];
    const profFriction = profDim.frictionItems[0];

    const diff = Math.round((profDim.index - persDim.index) * 10) / 10;

    // Determine type and whether item-level evidence actually sustains a crossing
    let type: CrossingType = forcedType ?? "tensao_contextual";
    let hasSufficientEvidence = true;

    if (!forcedType) {
      if (Math.abs(diff) >= 20 && (persFriction || profFriction) && (persSupport || profSupport)) {
        type = "assimetria_etapas";
      } else if (persDim.index >= 65 && profDim.index >= 65 && persSupport && profSupport) {
        type = "recurso_sustenta_forca";
      } else if (persFriction && profFriction) {
        type = "tensao_contextual";
      } else {
        type = "evidencia_insuficiente";
        hasSufficientEvidence = false;
      }
    }

    if (
      type === "evidencia_insuficiente" ||
      (persDim.answeredCount < 4 || profDim.answeredCount < 4) ||
      (!persSupport && !persFriction && !profSupport && !profFriction)
    ) {
      type = "evidencia_insuficiente";
      hasSufficientEvidence = false;
    }

    // Contrary evidence check
    let contraryEvidence: string | null = null;
    if (type === "tensao_contextual" && (persSupport || profSupport)) {
      const cItem = profSupport || persSupport!;
      contraryEvidence = `Evidência em sentido contrário: apesar do ponto de atenção, você marcou resposta favorável (${cItem.rawValue}/5) no item "${cItem.text}", demonstrando que o atrito não ocorre de forma generalizada.`;
    } else if (type === "assimetria_etapas" && profDim.index >= 75 && profFriction) {
      contraryEvidence = `Ressalva específica sustentada por item: dentro da força profissional em ${profDim.name}, apenas o item "${profFriction.text}" (${profFriction.rawValue}/5) indica condição pontual de atenção.`;
    }

    if (!hasSufficientEvidence) {
      rows.push({
        id: key,
        type: "evidencia_insuficiente",
        typeLabel: "Cruzamento sem Evidência Suficiente nos Itens",
        personalDimName: persDim.name,
        personalFormattedIndex: persDim.formattedIndex,
        personalIndex: persDim.index,
        professionalDimName: profDim.name,
        professionalFormattedIndex: profDim.formattedIndex,
        professionalIndex: profDim.index,
        hasSufficientEvidence: false,
        itemEvidences: `Respostas predominantemente neutras (3/5) ou sem itens extremos concomitantes entre ${persDim.name} (${persDim.formattedIndex}/100) e ${profDim.name} (${profDim.formattedIndex}/100).`,
        contraryEvidence: null,
        relationshipHypothesis:
          "O cruzamento entre estas duas dimensões não está sustentado pelos dados disponíveis nesta aplicação. Não há base nos itens respondidos para inferir relação comportamental ou explicação emocional.",
        alternativeExplanation:
          "Variações moderadas de pontuação podem decorrer da especificidade do momento atual, de demandas técnicas do cargo ou da ausência de situações recentes ligadas aos itens.",
        howToVerify:
          "Observe ao longo das próximas duas semanas se situações práticas de trabalho ativam algum item específico dessas dimensões antes de estabelecer qualquer meta conjunta.",
        fullEditorialParagraph: `No par entre ${persDim.name} (${persDim.formattedIndex}/100) e ${profDim.name} (${profDim.formattedIndex}/100), os itens respondidos não apresentam evidências comportamentais específicas suficientes para sustentar uma hipótese de relação direta. Seguindo o rigor metodológico do ID360, registra-se a ausência de evidência sem atribuir explicações emocionais.`,
      });
      return;
    }

    if (type === "recurso_sustenta_forca") {
      const pEv = persSupport!;
      const lEv = profSupport!;
      const itemEvidences = `Pessoal — Item ${pEv.questionNumber} (${pEv.rawValue}/5): "${pEv.text}" | Profissional — Item ${lEv.questionNumber} (${lEv.rawValue}/5): "${lEv.text}"`;
      const relationshipHypothesis = `Você relata prática consistente em "${pEv.text}" e indica facilidade profissional em "${lEv.text}". Esse repertório pessoal de ${persDim.name.toLowerCase()} atua como alicerce direto para sustentar sua segurança em ${profDim.name.toLowerCase()} nos momentos de maior exigência da equipe.`;
      const alternativeExplanation =
        "A maturidade dos processos da área, acordos claros de governança e a senioridade da equipe também contribuem para a estabilidade dessa força profissional.";
      const howToVerify = `Nos próximos dois alinhamentos críticos de ${profDim.name.toLowerCase()}, utilize intencionalmente essa estabilidade pessoal para apoiar uma prioridade em desenvolvimento e peça feedback à equipe sobre a clareza percebida.`;
      const fullEditorialParagraph = `${relationshipHypothesis} ${alternativeExplanation} ${howToVerify}`;

      rows.push({
        id: key,
        type,
        typeLabel: "Recurso Pessoal que Sustenta Força Profissional",
        personalDimName: persDim.name,
        personalFormattedIndex: persDim.formattedIndex,
        personalIndex: persDim.index,
        professionalDimName: profDim.name,
        professionalFormattedIndex: profDim.formattedIndex,
        professionalIndex: profDim.index,
        hasSufficientEvidence: true,
        itemEvidences,
        contraryEvidence,
        relationshipHypothesis,
        alternativeExplanation,
        howToVerify,
        fullEditorialParagraph,
      });
      return;
    }

    if (type === "assimetria_etapas") {
      // Handle e.g. Identidade e autoestima (46,9) vs Delegação e autonomia (93,8)
      // Must preserve professional strength if profDim.index >= 75, and ONLY add caveat if profDim has a specific friction item!
      const pItem = persFriction || persSupport || persDim.items[0];
      const lItem =
        profDim.index >= 75
          ? profSupport || profDim.items[0]
          : profFriction || profSupport || profDim.items[0];

      const itemEvidences = `Pessoal (${persDim.formattedIndex}/100) — Item ${pItem.questionNumber} (${pItem.rawValue}/5): "${pItem.text}" | Profissional (${profDim.formattedIndex}/100) — Item ${lItem.questionNumber} (${lItem.rawValue}/5): "${lItem.text}"`;

      let relationshipHypothesis = "";
      if (profDim.index >= 75 && persDim.index < 60) {
        const specificCaveat = profFriction
          ? ` Há apenas uma condição específica a monitorar indicada no item profissional "${profFriction.text}" (nota ${profFriction.rawValue}/5).`
          : " Os itens profissionais não apontam prejuízo à sua capacidade de execução e delegação, que deve ser integralmente preservada e reconhecida como ponto forte.";
        relationshipHypothesis = `Observa-se uma diferença expressiva entre etapas: no trabalho, você demonstra força consolidada em ${profDim.name} (${profDim.formattedIndex}/100, sustentada por "${lItem.text}", nota ${lItem.rawValue}/5), enquanto na esfera pessoal relata maior autocrítica ou oscilação em ${persDim.name} (${persDim.formattedIndex}/100, evidenciada em "${pItem.text}", nota ${pItem.rawValue}/5).${specificCaveat} Vale investigar como você protege essa competência profissional no trabalho mesmo quando enfrenta cobrança interna na esfera pessoal.`;
      } else if (persDim.index >= 70 && profDim.index < 60) {
        relationshipHypothesis = `Você demonstra facilidade na vida pessoal em ${persDim.name} (${persDim.formattedIndex}/100, item "${pItem.text}", nota ${pItem.rawValue}/5), mas relata atrito no trabalho em ${profDim.name} (${profDim.formattedIndex}/100, item "${lItem.text}", nota ${lItem.rawValue}/5). Vale investigar que barreiras do ambiente organizacional impedem a transferência desse recurso pessoal já disponível para sua liderança.`;
      } else {
        relationshipHypothesis = `Diferença de ${formatPtBrNumber(Math.abs(diff))} pontos entre ${persDim.name} (${persDim.formattedIndex}/100) e ${profDim.name} (${profDim.formattedIndex}/100), evidenciada pelas respostas em "${pItem.text}" (${pItem.rawValue}/5) e "${lItem.text}" (${lItem.rawValue}/5).`;
      }

      const alternativeExplanation =
        "Papéis profissionais bem delimitados, rituais claros de gestão e experiência técnica na função frequentemente permitem alto desempenho no trabalho mesmo quando uma dimensão pessoal atravessa momento de maior exigência.";
      const howToVerify =
        profDim.index >= 75
          ? `Mantenha sua prática consolidada em ${profDim.name} e observe, nas próximas duas semanas, quais critérios objetivos você utiliza no trabalho que poderiam reduzir a autocrítica relatada em ${persDim.name}.`
          : `Nas próximas duas situações de ${profDim.name.toLowerCase()}, aplique deliberadamente o mesmo critério que você já utiliza com sucesso em ${persDim.name.toLowerCase()} e registre o resultado.`;

      rows.push({
        id: key,
        type,
        typeLabel: "Diferença entre Etapas para Investigação",
        personalDimName: persDim.name,
        personalFormattedIndex: persDim.formattedIndex,
        personalIndex: persDim.index,
        professionalDimName: profDim.name,
        professionalFormattedIndex: profDim.formattedIndex,
        professionalIndex: profDim.index,
        hasSufficientEvidence: true,
        itemEvidences,
        contraryEvidence,
        relationshipHypothesis,
        alternativeExplanation,
        howToVerify,
        fullEditorialParagraph: `${relationshipHypothesis} ${alternativeExplanation} ${howToVerify}`,
      });
      return;
    }

    // Default: tensao_contextual
    const pEv = persFriction || persDim.neutralItems[0] || persDim.items[0];
    const lEv = profFriction || profDim.neutralItems[0] || profDim.items[0];
    const itemEvidences = `Pessoal — Item ${pEv.questionNumber} (${pEv.rawValue}/5): "${pEv.text}" | Profissional — Item ${lEv.questionNumber} (${lEv.rawValue}/5): "${lEv.text}"`;
    const relationshipHypothesis = `Você relata na etapa pessoal "${pEv.text}" (nota ${pEv.rawValue}/5) e indica no contexto profissional "${lEv.text}" (nota ${lEv.rawValue}/5). Vale investigar se, sob pressão de prazo ou expectativa elevada, esse padrão pessoal dificulta sustentar o comportamento esperado em ${profDim.name.toLowerCase()}.`;
    const alternativeExplanation =
      "A criticidade da entrega, o volume simultâneo de demandas, processos pouco definidos ou a maturidade atual da equipe também podem explicar esse comportamento no trabalho.";
    const howToVerify = `${profDim.sevenDayAction} Observe em quais momentos você sentiu impulso de repetir o padrão antigo e qual foi o gatilho concreto.`;

    rows.push({
      id: key,
      type: "tensao_contextual",
      typeLabel: "Possível Tensão Contextual Pessoal × Liderança",
      personalDimName: persDim.name,
      personalFormattedIndex: persDim.formattedIndex,
      personalIndex: persDim.index,
      professionalDimName: profDim.name,
      professionalFormattedIndex: profDim.formattedIndex,
      professionalIndex: profDim.index,
      hasSufficientEvidence: true,
      itemEvidences,
      contraryEvidence,
      relationshipHypothesis,
      alternativeExplanation,
      howToVerify,
      fullEditorialParagraph: `${relationshipHypothesis} ${contraryEvidence ? `${contraryEvidence} ` : ""}${alternativeExplanation} ${howToVerify}`,
    });
  };

  // 1. Look for a Personal Resource that sustains a Professional Strength
  const topProfStrength = profissional.supportPillars[0];
  const mappedPersForStrengthIdx =
    PROFESSIONAL_PERSONAL_MAP[topProfStrength.dimIndex]?.[1] ?? 0;
  const candidatePersStrength =
    pessoal.dimensions[mappedPersForStrengthIdx].index >= 65
      ? pessoal.dimensions[mappedPersForStrengthIdx]
      : pessoal.supportPillars[0];

  if (
    topProfStrength.index >= 65 &&
    candidatePersStrength.index >= 65 &&
    topProfStrength.supportingItems.length > 0 &&
    candidatePersStrength.supportingItems.length > 0
  ) {
    addPairRow(candidatePersStrength, topProfStrength, "recurso_sustenta_forca");
  }

  // 2. Look for Stage Asymmetry / Difference worthy of investigation
  // Specifically checks if a lower personal dimension (< 60) coexists with a high professional strength (>= 75)
  // (e.g. regression case: Identidade e autoestima 46,9 coexisting with Delegação e autonomia 93,8)
  // OR vice-versa
  const lowPersonalHighProfCand = (() => {
    const lowPers = [...pessoal.dimensions]
      .filter((d) => d.index < 60 && d.frictionItems.length > 0)
      .sort((a, b) => a.index - b.index);
    const highProfs = [...profissional.dimensions]
      .filter((d) => d.index >= 75 && d.supportingItems.length > 0)
      .sort((a, b) => b.index - a.index);
    if (lowPers.length > 0 && highProfs.length > 0) {
      return { pers: lowPers[0], prof: highProfs[0] };
    }
    return null;
  })();

  if (lowPersonalHighProfCand) {
    addPairRow(
      lowPersonalHighProfCand.pers,
      lowPersonalHighProfCand.prof,
      "assimetria_etapas"
    );
  } else {
    // Check mapped pairs with large difference (>= 20 points)
    for (const [profIdx, persIdx] of PROFESSIONAL_PERSONAL_MAP) {
      const pDim = pessoal.dimensions[persIdx];
      const lDim = profissional.dimensions[profIdx];
      if (
        Math.abs(lDim.index - pDim.index) >= 20 &&
        (pDim.frictionItems.length > 0 || lDim.frictionItems.length > 0)
      ) {
        addPairRow(pDim, lDim, "assimetria_etapas");
        break;
      }
    }
  }

  // 3. Look for Contextual Tensions on the priority areas
  for (const profPriority of profissional.priorityAreas) {
    const mappedPersIdx =
      PROFESSIONAL_PERSONAL_MAP[profPriority.dimIndex]?.[1] ?? 0;
    const persDim = pessoal.dimensions[mappedPersIdx];
    addPairRow(persDim, profPriority);
  }

  // 4. If fewer than 4 rows, add personal priority mapped to its corresponding professional dimension
  if (rows.length < 4) {
    for (const persPriority of pessoal.priorityAreas) {
      const pair = PROFESSIONAL_PERSONAL_MAP.find(
        ([, pIdx]) => pIdx === persPriority.dimIndex
      );
      const profIdx = pair ? pair[0] : persPriority.dimIndex;
      addPairRow(persPriority, profissional.dimensions[profIdx]);
    }
  }

  return rows.slice(0, 4);
}

export function buildIntegratedPlan(
  pessoal: StageExecutiveReport,
  profissional: StageExecutiveReport,
  crossings: CrossDomainRow[]
): IntegratedPriorityPlan[] {
  const validCrossings = crossings.filter((c) => c.hasSufficientEvidence);
  const tensionCrossings = validCrossings.filter(
    (c) => c.type === "tensao_contextual" || c.type === "assimetria_etapas"
  );

  const primaryProf = profissional.priorityAreas[0];
  const primaryPers = pessoal.priorityAreas[0];
  const secondaryProf = profissional.priorityAreas[1];
  const secondaryPers = pessoal.priorityAreas[1];

  const plan1: IntegratedPriorityPlan = {
    priorityNumber: 1,
    title: `Alinhamento entre ${primaryPers.name} e ${primaryProf.name}`,
    relatedDimensions: `${primaryPers.name} (${primaryPers.formattedIndex}/100) × ${primaryProf.name} (${primaryProf.formattedIndex}/100)`,
    targetBehavior: `Substituir a resposta automática relatada em "${primaryPers.frictionItems[0]?.text ?? primaryPers.items[0].text}" pela prática estruturada de ${primaryProf.name.toLowerCase()} ("${primaryProf.examplePhraseOrConduct ?? primaryProf.advice}").`,
    practiceSituation: `Reuniões de alinhamento de expectativas, delegação de demandas críticas ou conversas sob pressão de prazo nos próximos 30 a 90 dias.`,
    frequency: "Em ao menos 2 situações reais por semana, com registro breve ao final de cada semana.",
    observableIndicator: `${primaryProf.observableIndicator} combinado a ${primaryPers.observableIndicator.charAt(0).toLowerCase()}${primaryPers.observableIndicator.slice(1)}`,
    feedbackMethod:
      "Pergunta direta ao final de alinhamentos quinzenais (1:1): “O quanto minhas expectativas, limites de autonomia e critérios de acompanhamento ficaram claros nesta entrega?”",
    evaluationCriteria: {
      days30: `Primeiros 30 dias (Experimentação): aplicar o comportamento-alvo em 6 a 8 situações reais e identificar os gatilhos que antes levavam ao padrão de atrito.`,
      days60: `60 dias (Calibração com Feedback): colher a primeira rodada de feedback voluntário da equipe e ajustar a comunicação onde ainda houver ambiguidade.`,
      days90: `90 dias (Consolidação no Ritual): comportamento incorporado aos rituais da área sem exigir esforço corretivo constante, confirmado pelos indicadores observáveis.`,
    },
  };

  const secondPairTitle =
    tensionCrossings[1]
      ? `Sustentação de ${tensionCrossings[1].professionalDimName} com apoio de ${tensionCrossings[1].personalDimName}`
      : `Evolução combinada em ${secondaryPers.name} e ${secondaryProf.name}`;

  const plan2: IntegratedPriorityPlan = {
    priorityNumber: 2,
    title: secondPairTitle,
    relatedDimensions: `${secondaryPers.name} (${secondaryPers.formattedIndex}/100) × ${secondaryProf.name} (${secondaryProf.formattedIndex}/100)`,
    targetBehavior: `Praticar a pausa reflexiva e o critério de ${secondaryPers.name.toLowerCase()} para executar com consistência a conduta de ${secondaryProf.name.toLowerCase()}: "${secondaryProf.sevenDayAction}".`,
    practiceSituation: `Momentos de mudança de rota, divergência técnica na equipe ou negociação de prazos e prioridades.`,
    frequency: "Revisão semanal de 15 minutos na agenda + aplicação em 1 ritual de equipe por semana.",
    observableIndicator: `${secondaryProf.observableIndicator}`,
    feedbackMethod:
      "Checagem rápida com dois interlocutores-chave após reuniões de decisão ou resolução de impasses: “Como você percebeu a abertura e a objetividade na condução deste tema?”",
    evaluationCriteria: {
      days30: `Primeiros 30 dias: mapear e interromper a reação automática diante de contratempos em ${secondaryPers.name.toLowerCase()}, testando o novo combinado com a equipe.`,
      days60: `60 dias: validar com os interlocutores se a mudança de postura gerou maior clareza e segurança psicológica nas entregas.`,
      days90: `90 dias: comparar os registros do trimestre e reavaliar as duas dimensões na escala do ID360.`,
    },
  };

  return [plan1, plan2];
}

export function generateFullID360EditorialReport(
  personalAnswers: Record<string, number>,
  professionalAnswers: Record<string, number>,
  reflections?: { pessoal?: string; profissional?: string }
): FullID360EditorialReport {
  const pessoal = buildStageExecutiveReport(
    "pessoal",
    personalAnswers,
    reflections?.pessoal
  );
  const profissional = buildStageExecutiveReport(
    "profissional",
    professionalAnswers,
    reflections?.profissional
  );

  const globalIndex =
    Math.round(((pessoal.overallIndex + profissional.overallIndex) / 2) * 10) /
    10;
  const formattedGlobalIndex = formatPtBrNumber(globalIndex, 1);
  const globalBand = getScoreBand(globalIndex);
  const globalBandLabel = BAND_METADATA[globalBand].label;

  const gap =
    Math.round((profissional.overallIndex - pessoal.overallIndex) * 10) / 10;

  let integratedHeadline = "";
  let integratedExecutiveText = "";

  if (gap >= 10) {
    integratedHeadline = `Expressão profissional (${profissional.formattedOverallIndex}/100) acima da média pessoal (${pessoal.formattedOverallIndex}/100)`;
    integratedExecutiveText = `A leitura integrada das 128 afirmações mostra que você sustenta entregas e comportamentos de liderança em patamar superior (${profissional.formattedOverallIndex}/100) ao seu índice médio na etapa pessoal (${pessoal.formattedOverallIndex}/100). Esse desenho indica recursos profissionais bem estruturados — como ${profissional.supportPillars[0].name} (${profissional.supportPillars[0].formattedIndex}/100) — que devem ser preservados, ao mesmo tempo em que convida a fortalecer sua base pessoal em ${pessoal.priorityAreas[0].name} (${pessoal.priorityAreas[0].formattedIndex}/100) para evitar custo emocional silencioso.`;
  } else if (gap <= -10) {
    integratedHeadline = `Base pessoal (${pessoal.formattedOverallIndex}/100) mais consolidada que a expressão profissional (${profissional.formattedOverallIndex}/100)`;
    integratedExecutiveText = `Seus resultados revelam um repertório pessoal sólido (${pessoal.formattedOverallIndex}/100), com destaque para ${pessoal.supportPillars[0].name} (${pessoal.supportPillars[0].formattedIndex}/100), enquanto o contexto profissional (${profissional.formattedOverallIndex}/100) concentra desafios práticos em ${profissional.priorityAreas[0].name} (${profissional.priorityAreas[0].formattedIndex}/100). O principal ganho deste ciclo está em traduzir as habilidades de autorregulação que você já domina na vida pessoal para os rituais de gestão com a equipe.`;
  } else {
    integratedHeadline = `Coerência entre repertório pessoal (${pessoal.formattedOverallIndex}/100) e exercício da liderança (${profissional.formattedOverallIndex}/100)`;
    integratedExecutiveText = `As duas etapas do ID360 apresentam índices próximos (diferença de apenas ${formatPtBrNumber(Math.abs(gap))} pontos), indicando simetria entre como você se percebe na esfera pessoal e como atua na liderança. Suas forças em ${pessoal.supportPillars[0].name} (${pessoal.supportPillars[0].formattedIndex}/100) e ${profissional.supportPillars[0].name} (${profissional.supportPillars[0].formattedIndex}/100) oferecem base estável para trabalhar as prioridades identificadas.`;
  }

  const crossings = buildCrossDomainInsights(pessoal, profissional);
  const integratedPlan = buildIntegratedPlan(pessoal, profissional, crossings);

  const methodologicalNote =
    "O MÉTODO ID360 é uma ferramenta de autoconhecimento e desenvolvimento de liderança baseada em autorrelato descritivo (escala de 0 a 100 calculada diretamente a partir das 128 afirmações respondidas). As pontuações descrevem padrões comportamentais autorrelatados — como cautela para confiar, necessidade de previsibilidade ou sensibilidade à desaprovação — e não representam percentis populacionais, diagnóstico clínico, inferência sobre traumas ou conversão em percentuais de temperamentos clássicos ou perfis DISC.";

  return {
    pessoal,
    profissional,
    globalIndex,
    formattedGlobalIndex,
    globalBand,
    globalBandLabel,
    integratedHeadline,
    integratedExecutiveText,
    crossings,
    integratedPlan,
    methodologicalNote,
  };
}

export interface ImportedEvaluationPayload {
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
  isLegacyFormat: boolean;
  personalCount: number;
  professionalCount: number;
}

export function parseImportedEvaluationJSON(rawJson: string): ImportedEvaluationPayload {
  const parsed = JSON.parse(rawJson);
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Formato JSON inválido.");
  }

  const participant =
    typeof parsed.participante === "string" && parsed.participante.trim()
      ? parsed.participante.trim()
      : typeof parsed.participant === "string" && parsed.participant.trim()
        ? parsed.participant.trim()
        : "Participante";

  const email = typeof parsed.email === "string" ? parsed.email : "";
  const whatsapp = typeof parsed.whatsapp === "string" ? parsed.whatsapp : "";

  const rawRespostas = parsed.respostas || parsed.answers || {};
  const rawPessoal = rawRespostas.pessoal || parsed.pessoalAnswers || {};
  const rawProfissional =
    rawRespostas.profissional || parsed.profissionalAnswers || {};

  const sanitizeAnswers = (obj: Record<string, unknown>): Record<string, number> => {
    const clean: Record<string, number> = {};
    if (!obj || typeof obj !== "object") return clean;
    for (const [k, v] of Object.entries(obj)) {
      const num = Number(v);
      if (/^[0-7]-[0-7]$/.test(k) && Number.isInteger(num) && num >= 1 && num <= 5) {
        clean[k] = num;
      }
    }
    return clean;
  };

  const pessoal = sanitizeAnswers(rawPessoal);
  const profissional = sanitizeAnswers(rawProfissional);

  const rawReflexoes = parsed.reflexoes || parsed.reflections || {};
  const reflections = {
    pessoal:
      typeof rawReflexoes.pessoal === "string" ? rawReflexoes.pessoal : "",
    profissional:
      typeof rawReflexoes.profissional === "string"
        ? rawReflexoes.profissional
        : "",
  };

  const isLegacyFormat = !parsed.analisePersonalizada;

  return {
    participant,
    email,
    whatsapp,
    answers: { pessoal, profissional },
    reflections,
    isLegacyFormat,
    personalCount: Object.keys(pessoal).length,
    professionalCount: Object.keys(profissional).length,
  };
}
