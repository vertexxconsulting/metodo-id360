export const CURRENT_TERMS_LGPD_VERSION = "v1.0-2026-12";

export const BONUS_BOOK_CATALOG = [
  {
    slug: "curando-almas-feridas",
    title: 'Livro Digital "Curando Almas Feridas"',
    subtitle: "A Raiz Pessoal da Sabotagem",
    description:
      "Rejeição, culpa, carência de validação e traumas que se disfarçam de perfeccionismo, centralização e incapacidade de dizer não.",
    coverUrl: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_18.03.24_675fe1e1.jpeg",
  },
  {
    slug: "escada-invisivel",
    title: 'Livro Digital "A Escada Invisível"',
    subtitle: "O Manual Tático de Carreira e Poder",
    description:
      "As regras não escritas do jogo do poder, posicionamento estratégico, leitura corporativa e negociação de alto valor.",
    coverUrl: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_18.04_ebb1d7c3.jpeg",
  },
] as const;

export type BonusBookSlug = (typeof BONUS_BOOK_CATALOG)[number]["slug"];

export const TERMS_OF_USE_FULL_TEXT = `TERMOS DE USO — PLATAFORMA MÉTODO ID360 (${CURRENT_TERMS_LGPD_VERSION})

1. LICENÇA INDIVIDUAL E INTRANSFERÍVEL
O acesso adquirido por meio da Hotmart concede ao comprador titular uma licença pessoal, individual e intransferível para realizar o Diagnóstico Comportamental ID360 (128 vetores) e acessar seus Cadernos Analíticos e bônus digitais.

2. TRAVA DE SEGURANÇA (1 IP E 1 DISPOSITIVO)
Para proteger a propriedade intelectual do Método ID360 contra rateios e compartilhamentos indevidos, o primeiro logon vincula a licença exclusivamente a um único endereço IP e a um único dispositivo/navegador. Tentativas de acesso em redes ou aparelhos divergentes são bloqueadas e registradas nos logs internos de segurança. Trocas legítimas de rede ou aparelho devem ser solicitadas ao suporte oficial.

3. FINALIZAÇÃO ÚNICA E REINÍCIO MEDIANTE SUPORTE
Após a conclusão e envio das 128 afirmações (64 pessoais e 64 profissionais), o questionário é consolidado e bloqueado para preservar a integridade psicométrica do Dossiê 360°. Apenas os resultados e a exportação em PDF permanecem disponíveis. Caso o titular responda incorretamente e necessite refazer, deverá solicitar o reinício à equipe de suporte.

4. MARCA D'ÁGUA E PROPRIEDADE INTELECTUAL
Os relatórios em PDF gerados pela plataforma carregam identificação rastreável do titular (nome, e-mail e IP autorizado). É proibida a reprodução comercial, revenda ou distribuição pública do questionário, algoritmo ou dos livros bônus sem autorização expressa de Patrick Teixeira.`;

export const LGPD_PRIVACY_POLICY_FULL_TEXT = `POLÍTICA DE PRIVACIDADE & TRATAMENTO DE DADOS — LGPD (${CURRENT_TERMS_LGPD_VERSION})

1. CONTROLADOR E FINALIDADE
Em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), os dados cadastrais (nome, e-mail, telefone) e as respostas comportamentais fornecidas nas 128 afirmações do Diagnóstico ID360 são tratados exclusivamente para:
(a) processamento do Algoritmo de Correlação Cruzada e emissão dos 3 Cadernos Analíticos;
(b) autenticação segura, prevenção a fraudes e auditoria de IP/dispositivo;
(c) atendimento de suporte, lembretes de conclusão e envio de credenciais/materiais adquiridos.

2. SIGILO E NÃO COMPARTILHAMENTO
Suas respostas pessoais e profissionais são tratadas com sigilo estrito e armazenadas em banco criptografado em trânsito e em repouso. Em hipótese alguma seus dados íntimos ou pontuações são vendidos ou compartilhados com terceiros ou empregadores sem sua autorização expressa.

3. DIREITOS DO TITULAR
Você pode solicitar confirmação de tratamento, exportação de seus dados (JSON/PDF), correção ou eliminação definitiva de sua conta entrando em contato com o suporte oficial indicado na plataforma.`;
