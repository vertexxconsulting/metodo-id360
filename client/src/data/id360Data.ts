export interface Item {
  text: string;
  reverse: boolean;
}

export interface Dimension {
  name: string;
  items: Item[];
}

export interface BankData {
  pessoal: Dimension[];
  profissional: Dimension[];
}

export const BANK: BankData = {
  pessoal: [
    {
      name: "Identidade e autoestima",
      items: [
        { text: "Reconheço qualidades pessoais sem depender de elogios.", reverse: false },
        { text: "Uma crítica me faz questionar meu valor como pessoa.", reverse: true },
        { text: "Consigo reconhecer erros sem me definir por eles.", reverse: false },
        { text: "Comparo meu valor pessoal ao sucesso dos outros.", reverse: true },
        { text: "Sei identificar o que é importante para mim.", reverse: false },
        { text: "Preciso demonstrar competência o tempo todo para me sentir aceito.", reverse: true },
        { text: "Consigo reconhecer minhas necessidades com respeito.", reverse: false },
        { text: "Tenho dificuldade de reconhecer minhas próprias conquistas.", reverse: true },
      ],
    },
    {
      name: "Regulação emocional",
      items: [
        { text: "Identifico quando uma emoção está influenciando minhas decisões.", reverse: false },
        { text: "Reajo de forma impulsiva quando me sinto contrariado.", reverse: true },
        { text: "Consigo me acalmar depois de uma situação frustrante.", reverse: false },
        { text: "Fico preso por muito tempo a situações que me irritaram.", reverse: true },
        { text: "Percebo sinais físicos de estresse antes de perder a calma.", reverse: false },
        { text: "Descarrego minha tensão em pessoas próximas.", reverse: true },
        { text: "Consigo escolher como responder mesmo quando estou chateado.", reverse: false },
        { text: "Pequenos contratempos prejudicam muito meu equilíbrio.", reverse: true },
      ],
    },
    {
      name: "Segurança e confiança",
      items: [
        { text: "Consigo construir confiança gradualmente com outras pessoas.", reverse: false },
        { text: "Interpreto silêncio ou distância como sinal de rejeição.", reverse: true },
        { text: "Consigo pedir ajuda sem me sentir inferior.", reverse: false },
        { text: "Tenho receio constante de que pessoas importantes me decepcionem.", reverse: true },
        { text: "Consigo discordar sem sentir que o vínculo está ameaçado.", reverse: false },
        { text: "Evito mostrar dúvidas para não perder o respeito dos outros.", reverse: true },
        { text: "Consigo avaliar a confiança com base em fatos atuais.", reverse: false },
        { text: "Depois de uma decepção, desconfio de quase todo mundo.", reverse: true },
      ],
    },
    {
      name: "Crenças e interpretações",
      items: [
        { text: "Questiono minhas primeiras interpretações quando faltam informações.", reverse: false },
        { text: "Costumo presumir que críticas significam desaprovação pessoal.", reverse: true },
        { text: "Consigo considerar explicações alternativas para uma situação.", reverse: false },
        { text: "Quando algo dá errado, concluo rapidamente que sempre será assim.", reverse: true },
        { text: "Percebo quando minhas expectativas influenciam minha leitura dos fatos.", reverse: false },
        { text: "Frequentemente imagino o pior antes de ter evidências.", reverse: true },
        { text: "Consigo mudar de opinião diante de informações novas.", reverse: false },
        { text: "Trato pensamentos negativos como se fossem fatos comprovados.", reverse: true },
      ],
    },
    {
      name: "Limites e autonomia",
      items: [
        { text: "Consigo dizer não sem desrespeitar a outra pessoa.", reverse: false },
        { text: "Aceito pedidos que me prejudicam para evitar desagradar.", reverse: true },
        { text: "Expresso minhas necessidades de maneira clara.", reverse: false },
        { text: "Sinto culpa intensa quando priorizo minhas responsabilidades.", reverse: true },
        { text: "Consigo negociar limites de tempo e disponibilidade.", reverse: false },
        { text: "Evito me posicionar quando espero discordância.", reverse: true },
        { text: "Tomo decisões coerentes com meus valores.", reverse: false },
        { text: "Deixo outras pessoas decidirem por mim para evitar conflitos.", reverse: true },
      ],
    },
    {
      name: "Vínculos e pertencimento",
      items: [
        { text: "Consigo criar relações respeitosas com pessoas diferentes.", reverse: false },
        { text: "Mudo excessivamente meu comportamento para ser aceito.", reverse: true },
        { text: "Consigo falar de necessidades afetivas com clareza.", reverse: false },
        { text: "Sinto que preciso agradar a todos para pertencer.", reverse: true },
        { text: "Reconheço contribuições e qualidades de pessoas próximas.", reverse: false },
        { text: "Me afasto automaticamente quando alguém discorda de mim.", reverse: true },
        { text: "Consigo manter relações mesmo diante de diferenças.", reverse: false },
        { text: "Tenho dificuldade de me sentir incluído em grupos.", reverse: true },
      ],
    },
    {
      name: "Controle e flexibilidade",
      items: [
        { text: "Consigo lidar com mudanças inesperadas de planos.", reverse: false },
        { text: "Preciso controlar detalhes para me sentir seguro.", reverse: true },
        { text: "Aceito que outras pessoas façam tarefas de modos diferentes.", reverse: false },
        { text: "Erros pequenos me provocam frustração desproporcional.", reverse: true },
        { text: "Consigo revisar decisões quando o contexto muda.", reverse: false },
        { text: "Tenho dificuldade de descansar quando algo está pendente.", reverse: true },
        { text: "Sei distinguir o que posso e não posso controlar.", reverse: false },
        { text: "Incertezas comuns me deixam excessivamente preocupado.", reverse: true },
      ],
    },
    {
      name: "Propósito e valores",
      items: [
        { text: "Tenho clareza sobre valores que orientam minhas escolhas.", reverse: false },
        { text: "Minha motivação depende quase totalmente de reconhecimento externo.", reverse: true },
        { text: "Encontro sentido em atividades importantes do cotidiano.", reverse: false },
        { text: "Abro mão frequentemente dos meus valores para obter aprovação.", reverse: true },
        { text: "Consigo estabelecer objetivos coerentes com minhas prioridades.", reverse: false },
        { text: "Sinto que preciso provar meu valor por meio de resultados.", reverse: true },
        { text: "Sei descrever contribuições que desejo oferecer às pessoas.", reverse: false },
        { text: "Perco de vista minhas prioridades para atender expectativas alheias.", reverse: true },
      ],
    },
  ],
  profissional: [
    {
      name: "Comunicação assertiva",
      items: [
        { text: "Explico expectativas com clareza no trabalho.", reverse: false },
        { text: "Evito conversas difíceis mesmo quando são necessárias.", reverse: true },
        { text: "Escuto opiniões divergentes antes de responder.", reverse: false },
        { text: "Tenho dificuldade para dizer não a demandas inviáveis.", reverse: true },
        { text: "Dou feedback específico sobre comportamentos observáveis.", reverse: false },
        { text: "Minha comunicação fica agressiva ou indireta sob pressão.", reverse: true },
        { text: "Confirmo se mensagens importantes foram compreendidas.", reverse: false },
        { text: "Adio alinhamentos por receio da reação das pessoas.", reverse: true },
      ],
    },
    {
      name: "Delegação e autonomia",
      items: [
        { text: "Delego atividades com critérios claros de resultado.", reverse: false },
        { text: "Acompanho detalhes que poderiam ficar sob responsabilidade da equipe.", reverse: true },
        { text: "Ofereço autonomia proporcional à experiência da pessoa.", reverse: false },
        { text: "Prefiro executar sozinho para evitar possíveis erros dos outros.", reverse: true },
        { text: "Combino pontos de acompanhamento sem microgerenciar.", reverse: false },
        { text: "Retomo tarefas delegadas antes de dar chance à equipe.", reverse: true },
        { text: "Desenvolvo a capacidade das pessoas assumirem decisões.", reverse: false },
        { text: "Tenho dificuldade de confiar em entregas que não fiz pessoalmente.", reverse: true },
      ],
    },
    {
      name: "Gestão de conflitos",
      items: [
        { text: "Trato divergências antes que prejudiquem a equipe.", reverse: false },
        { text: "Evito abordar comportamentos inadequados para manter a harmonia.", reverse: true },
        { text: "Busco compreender os interesses envolvidos em conflitos.", reverse: false },
        { text: "Quando sou contrariado, transformo o desacordo em disputa pessoal.", reverse: true },
        { text: "Consigo mediar conversas com respeito e objetividade.", reverse: false },
        { text: "Tomo partido antes de ouvir as pessoas envolvidas.", reverse: true },
        { text: "Defino acordos e acompanho sua execução após conflitos.", reverse: false },
        { text: "Deixo conflitos sem resolução por tempo excessivo.", reverse: true },
      ],
    },
    {
      name: "Decisões sob pressão",
      items: [
        { text: "Defino prioridades com base em riscos e informações disponíveis.", reverse: false },
        { text: "Sob pressão, tomo decisões antes de verificar fatos essenciais.", reverse: true },
        { text: "Comunico incertezas e critérios das decisões.", reverse: false },
        { text: "Quando estou estressado, culpo pessoas antes de analisar causas.", reverse: true },
        { text: "Consigo ajustar decisões diante de novas evidências.", reverse: false },
        { text: "Evito decidir por medo de ser responsabilizado.", reverse: true },
        { text: "Distingo urgência real de pressão percebida.", reverse: false },
        { text: "Minha tensão prejudica a clareza das orientações.", reverse: true },
      ],
    },
    {
      name: "Influência e motivação",
      items: [
        { text: "Reconheço contribuições de forma específica.", reverse: false },
        { text: "Uso cobranças sem explicar o propósito das atividades.", reverse: true },
        { text: "Adapto minha comunicação às necessidades da equipe.", reverse: false },
        { text: "Tenho dificuldade para perceber quando alguém perdeu motivação.", reverse: true },
        { text: "Explico como as entregas contribuem para objetivos maiores.", reverse: false },
        { text: "Dependo principalmente de autoridade formal para obter colaboração.", reverse: true },
        { text: "Celebro avanços sem deixar de abordar problemas.", reverse: false },
        { text: "Raramente converso sobre interesses e desenvolvimento das pessoas.", reverse: true },
      ],
    },
    {
      name: "Gestão de pessoas",
      items: [
        { text: "Estabeleço combinados claros sobre responsabilidades.", reverse: false },
        { text: "Evito acompanhar desempenho até surgir um problema grave.", reverse: true },
        { text: "Faço conversas regulares de desenvolvimento.", reverse: false },
        { text: "Corrijo erros sem esclarecer expectativas futuras.", reverse: true },
        { text: "Distribuo oportunidades de aprendizagem de forma justa.", reverse: false },
        { text: "Tenho dificuldade para responsabilizar pessoas por acordos descumpridos.", reverse: true },
        { text: "Ofereço orientações práticas para melhorar desempenho.", reverse: false },
        { text: "Avalio pessoas principalmente por impressões momentâneas.", reverse: true },
      ],
    },
    {
      name: "Adaptabilidade",
      items: [
        { text: "Reviso processos quando surgem oportunidades de melhoria.", reverse: false },
        { text: "Resisto a mudanças mesmo quando há evidências favoráveis.", reverse: true },
        { text: "Estimulo a equipe a experimentar soluções seguras.", reverse: false },
        { text: "Interpreto questionamentos às minhas ideias como ameaça.", reverse: true },
        { text: "Aprendo com erros sem buscar culpados automaticamente.", reverse: false },
        { text: "Tenho dificuldade de mudar planos após decidir um caminho.", reverse: true },
        { text: "Peço feedback sobre minha forma de liderar.", reverse: false },
        { text: "Evito testar métodos novos por receio de perder controle.", reverse: true },
      ],
    },
    {
      name: "Liderança e cultura",
      items: [
        { text: "Incentivo relatos de problemas sem humilhação.", reverse: false },
        { text: "Desconsidero sugestões de pessoas menos experientes.", reverse: true },
        { text: "Demonstro coerência entre discurso e comportamento.", reverse: false },
        { text: "Repreendo erros de forma que as pessoas evitam se expor.", reverse: true },
        { text: "Promovo respeito e participação nas reuniões.", reverse: false },
        { text: "Tolerância a atitudes desrespeitosas varia conforme a pessoa.", reverse: true },
        { text: "Assumo responsabilidade pela minha contribuição aos problemas.", reverse: false },
        { text: "Tenho dificuldade para reconhecer publicamente meus erros.", reverse: true },
      ],
    },
  ],
};

export const ADVICE_PESSOAL = [
  "Experimente registrar uma autocrítica e uma interpretação mais equilibrada; reconheça uma conquista concreta por semana.",
  "Antes de reagir, nomeie a emoção, faça uma pausa e escolha uma resposta alinhada aos seus valores.",
  "Observe fatos e interpretações separadamente; converse com clareza quando surgir dúvida sobre intenções.",
  "Registre situação, pensamento inicial, evidências a favor e contra e explicações alternativas.",
  "Pratique uma recusa respeitosa com explicação breve e negociação de prioridades.",
  "Cultive uma conversa de conexão semanal e expresse necessidades sem pressupor a reação do outro.",
  "Escolha uma situação de incerteza e pratique distinguir influência possível de controle impossível.",
  "Escreva três valores e uma ação semanal concreta que expresse cada um.",
];

export const ADVICE_PROFISSIONAL = [
  "Prepare uma conversa usando fato observado, impacto, expectativa e escuta da outra parte.",
  "Delegue uma tarefa com objetivo, limites de autonomia e dois pontos de acompanhamento.",
  "Conduza uma conversa de conflito com escuta bilateral, acordos verificáveis e revisão posterior.",
  "Antes de uma decisão urgente, explicite risco, fatos conhecidos, lacunas e plano de revisão.",
  "Reconheça uma contribuição específica e explique seu impacto no propósito da equipe.",
  "Realize uma conversa individual de desenvolvimento e registre um acordo observável.",
  "Solicite uma sugestão de melhoria e teste uma mudança pequena e segura.",
  "Convide a equipe a relatar riscos sem punição por falar e acompanhe uma ação de melhoria.",
];

// Mapping between professional dimension index and personal dimension index
export const PROFESSIONAL_PERSONAL_MAP: [number, number][] = [
  [0, 4], // Comunicação assertiva -> Limites e autonomia
  [1, 6], // Delegação e autonomia -> Controle e flexibilidade
  [2, 2], // Gestão de conflitos -> Segurança e confiança
  [3, 1], // Decisões sob pressão -> Regulação emocional
  [4, 5], // Influência e motivação -> Vínculos e pertencimento
  [5, 0], // Gestão de pessoas -> Identidade e autoestima
  [6, 3], // Adaptabilidade -> Crenças e interpretações
  [7, 5], // Liderança e cultura -> Vínculos e pertencimento
];

export interface DimensionScore {
  name: string;
  mean: number;
  index: number;
  rawValues: number[];
}

export function calculateScores(
  category: "pessoal" | "profissional",
  answers: Record<string, number>
): DimensionScore[] {
  const dimensions = BANK[category];
  return dimensions.map((dim, di) => {
    const rawValues: number[] = [];
    const values = dim.items.map((item, ii) => {
      const raw = answers[`${di}-${ii}`] ?? 3;
      rawValues.push(raw);
      return item.reverse ? 6 - raw : raw;
    });
    const mean = values.reduce((acc, v) => acc + v, 0) / values.length;
    const index = Math.round(((mean - 1) * 25) * 10) / 10;
    return {
      name: dim.name,
      mean,
      index,
      rawValues,
    };
  });
}
