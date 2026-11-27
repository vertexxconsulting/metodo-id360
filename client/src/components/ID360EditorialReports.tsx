import React, { useState } from "react";
import {
  CrossDomainRow,
  DimensionDetailedReport,
  FullID360EditorialReport,
  StageExecutiveReport,
} from "@/data/id360ReportEngine";
import { ID360WheelChart } from "./ID360WheelChart";

export type EditorialReportTab = "pessoal" | "profissional" | "integrado_360" | "completo_pdf";

interface ID360EditorialReportsProps {
  mode: "stage1_only" | "full_360";
  participantName: string;
  participantEmail?: string;
  participantWhatsapp?: string;
  dateStr: string;
  personalReport: StageExecutiveReport;
  fullReport?: FullID360EditorialReport;
  onContinueToProfessional?: () => void;
  onExportJSON?: () => void;
  onRestart?: () => void;
}

function getBandPillClasses(band: DimensionDetailedReport["band"]) {
  switch (band) {
    case "ponto_forte":
      return "bg-[#e8f4ee] text-[#1f5f3b] border-[#b7dfc9]";
    case "equilibrio":
      return "bg-[#f3ecee] text-[#712e3a] border-[#dcc7cb]";
    case "em_desenvolvimento":
      return "bg-[#fdf3e7] text-[#8a5311] border-[#edd0a8]";
    case "atencao_prioritaria":
      return "bg-[#fbe9eb] text-[#8c1d2e] border-[#eab8c0]";
  }
}

function getCrossingBadgeClasses(type: CrossDomainRow["type"]) {
  switch (type) {
    case "recurso_sustenta_forca":
      return "bg-[#e8f4ee] text-[#1f5f3b] border-[#b7dfc9]";
    case "tensao_contextual":
      return "bg-[#fbe9eb] text-[#8c1d2e] border-[#eab8c0]";
    case "assimetria_etapas":
      return "bg-[#fdf3e7] text-[#8a5311] border-[#edd0a8]";
    case "evidencia_insuficiente":
      return "bg-[#f2eff0] text-[#5c4b4e] border-[#d6ccce]";
  }
}

function StageDimensionCard({
  dim,
  isProfessional,
}: {
  dim: DimensionDetailedReport;
  isProfessional: boolean;
}) {
  const [showAllItems, setShowAllItems] = useState(false);

  return (
    <article
      id={`dim-card-${dim.code}`}
      className="id360-print-card bg-white border border-[#e3d9db] rounded-2xl p-5 md:p-6 shadow-xs print:shadow-none print:border-[#d5c8cb] mb-5"
    >
      {/* Header: Code, Name, Score, Band */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 mb-4 border-b border-[#eee7e8]">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="font-mono text-xs font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-[#35191f] text-white">
              {dim.code}
            </span>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-md border ${getBandPillClasses(dim.band)}`}
            >
              {dim.bandLabel} · Faixa {dim.bandRange}
            </span>
            {dim.hasDivergence && (
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#fdf3e7] text-[#8a5311] border border-[#edd0a8]">
                ⚖ Respostas internas divergentes
              </span>
            )}
          </div>
          <h4 className="text-lg md:text-xl font-bold text-[#2b161a]">
            {dim.name}
          </h4>
        </div>

        <div className="text-right bg-[#faf7f8] border border-[#e5dcde] rounded-xl px-4 py-2">
          <div className="text-[10px] uppercase tracking-wider font-bold text-[#6e5a5e]">
            Índice ID360
          </div>
          <div className="text-2xl font-extrabold text-[#712e3a]">
            {dim.formattedIndex}
            <span className="text-xs font-semibold text-[#6e5a5e]">/100</span>
          </div>
          <div className="text-[11px] text-[#6e5a5e]">
            Média {dim.mean.toFixed(2).replace(".", ",")}/5 ({dim.answeredCount}/8 itens)
          </div>
        </div>
      </div>

      {/* 1. Significado da dimensão */}
      <div className="mb-4">
        <div className="text-xs font-bold uppercase tracking-wider text-[#712e3a] mb-1">
          1. Significado da Dimensão e Leitura da Pontuação ({dim.formattedIndex}/100)
        </div>
        <p className="text-sm text-[#2f1d20] leading-relaxed">
          {dim.simpleMeaning}
        </p>
      </div>

      {/* 2. Padrão observado e Evidências literais nos itens */}
      <div className="mb-4 bg-[#faf7f8] border border-[#e8dfe1] rounded-xl p-4">
        <div className="text-xs font-bold uppercase tracking-wider text-[#712e3a] mb-1.5">
          2. Padrão Observado nas Respostas e Evidências nos Itens
        </div>
        <p className="text-sm text-[#2f1d20] leading-relaxed mb-3">
          {dim.patternSummary}
        </p>

        {dim.hasDivergence && dim.divergenceNote && (
          <div className="mb-3 p-3 rounded-lg bg-[#fdf6ec] border border-[#ebd3b0] text-xs md:text-sm text-[#5c3709]">
            <strong>Alerta de Divergência Interna:</strong> {dim.divergenceNote}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="bg-white border border-[#e3d9db] rounded-lg p-3">
            <div className="font-bold text-[#1f5f3b] mb-1.5">
              Itens que Sustentam Recurso (notas 4–5 após inversão)
            </div>
            {dim.supportingItems.length > 0 ? (
              <ul className="space-y-1.5 text-[#382427]">
                {dim.supportingItems.slice(0, 3).map((it) => (
                  <li key={it.id} className="leading-snug">
                    • <strong>Item {it.questionNumber}</strong> (marcado{" "}
                    <strong>{it.rawValue}/5</strong>
                    {it.reverse ? ", invertido" : ", direto"}): “{it.text}”
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[#6e5a5e] italic">
                Nenhum item desta dimensão atingiu pontuação 4 ou 5 após inversão.
              </p>
            )}
          </div>

          <div className="bg-white border border-[#e3d9db] rounded-lg p-3">
            <div className="font-bold text-[#8c1d2e] mb-1.5">
              Itens com Atrito ou Oscilação (notas 1–2 após inversão)
            </div>
            {dim.frictionItems.length > 0 ? (
              <ul className="space-y-1.5 text-[#382427]">
                {dim.frictionItems.slice(0, 3).map((it) => (
                  <li key={it.id} className="leading-snug">
                    • <strong>Item {it.questionNumber}</strong> (marcado{" "}
                    <strong>{it.rawValue}/5</strong>
                    {it.reverse ? ", invertido" : ", direto"}): “{it.text}”
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[#1f5f3b] font-medium">
                Nenhum item desta dimensão apresentou atrito direto (notas 1 ou 2 após inversão).
              </p>
            )}
          </div>
        </div>

        {/* Optional expandable 8-item audit table */}
        <div className="mt-3 pt-2 border-t border-[#eae0e2] flex items-center justify-between no-print">
          <span className="text-[11px] text-[#6e5a5e]">
            Média itens diretos:{" "}
            <strong>{dim.affirmativeMean.toFixed(1).replace(".", ",")}/5</strong> ·
            Controle itens invertidos:{" "}
            <strong>{dim.reactiveMean.toFixed(1).replace(".", ",")}/5</strong>
          </span>
          <button
            type="button"
            onClick={() => setShowAllItems((v) => !v)}
            className="text-xs font-bold text-[#712e3a] hover:underline cursor-pointer"
          >
            {showAllItems
              ? "Ocultar gabarito dos 8 itens"
              : "Ver gabarito completo dos 8 itens"}
          </button>
        </div>

        {showAllItems && (
          <div className="mt-2 overflow-x-auto bg-white border border-[#e3d9db] rounded-lg p-2">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#eee7e8] text-[#6e5a5e]">
                  <th className="py-1 px-2">#</th>
                  <th className="py-1 px-2">Afirmação</th>
                  <th className="py-1 px-2">Tipo</th>
                  <th className="py-1 px-2 text-right">Nota Marcada</th>
                  <th className="py-1 px-2 text-right">Nota Ajustada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f4eff0]">
                {dim.items.map((it) => (
                  <tr key={it.id}>
                    <td className="py-1 px-2 font-mono">{it.questionNumber}</td>
                    <td className="py-1 px-2">{it.text}</td>
                    <td className="py-1 px-2">
                      {it.reverse ? "Invertido (6 - x)" : "Direto"}
                    </td>
                    <td className="py-1 px-2 text-right font-semibold">
                      {it.isAnswered ? `${it.rawValue}/5` : "Ausente (3/5)"}
                    </td>
                    <td className="py-1 px-2 text-right font-bold text-[#712e3a]">
                      {it.adjustedValue}/5
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 3 & 4. Situação concreta e Variação sob pressão */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="border border-[#e6dcde] rounded-xl p-3.5">
          <div className="text-xs font-bold uppercase tracking-wider text-[#712e3a] mb-1">
            3. {isProfessional ? "Como Aparece em Situação Real de Trabalho" : "Como Aparece em Situação Concreta do Cotidiano"}
          </div>
          <p className="text-sm text-[#2f1d20] leading-relaxed">
            {dim.everydayOrWorkSituation}
          </p>
        </div>

        <div className="border border-[#e6dcde] rounded-xl p-3.5">
          <div className="text-xs font-bold uppercase tracking-wider text-[#712e3a] mb-1">
            4. {isProfessional ? "Variação sob Pressão e Calibração da Força" : "Como Varia sob Pressão, Mudanças ou Relações Próximas"}
          </div>
          <p className="text-sm text-[#2f1d20] leading-relaxed">
            {dim.pressureOrContextVariation}
          </p>
        </div>
      </div>

      {/* 5. Recurso demonstrado / Habilidade para treinar + Checagem com a equipe (se profissional) */}
      <div className="mb-4 border border-[#e6dcde] rounded-xl p-3.5 bg-[#fcfafa]">
        <div className="text-xs font-bold uppercase tracking-wider text-[#712e3a] mb-1">
          5. Recurso Demonstrado e Habilidade Prática para Treinar
        </div>
        <p className="text-sm text-[#2f1d20] leading-relaxed">
          {dim.strengthOrSkillResource}
        </p>
        {isProfessional && dim.teamPerceptionCheck && (
          <p className="text-xs md:text-sm text-[#4f393d] mt-2 pt-2 border-t border-[#ebe2e4]">
            <strong>Como verificar a percepção da equipe:</strong>{" "}
            {dim.teamPerceptionCheck}
          </p>
        )}
      </div>

      {/* 6. Pergunta de reflexão, Ação de 7 dias, Frase/Conduta e Indicador Observável */}
      <div className="bg-[#f6eff0] border border-[#dfcdd0] rounded-xl p-4">
        <div className="text-xs font-bold uppercase tracking-wider text-[#712e3a] mb-2">
          6. Prática Recomendada, Reflexão e Indicador Observável (Próximos 7 Dias)
        </div>
        <div className="space-y-2 text-sm text-[#2b161a]">
          <p>
            <strong>Pergunta de reflexão:</strong>{" "}
            <span className="italic">{dim.reflectionQuestion}</span>
          </p>
          <p>
            <strong>Ação observável de 7 dias:</strong> {dim.sevenDayAction}
          </p>
          {dim.examplePhraseOrConduct && (
            <p className="bg-white/85 border border-[#e3d2d5] rounded-lg p-2.5 text-xs md:text-sm">
              <strong>Exemplo de frase ou conduta:</strong>{" "}
              {dim.examplePhraseOrConduct}
            </p>
          )}
          <p className="text-xs md:text-sm text-[#4f393d]">
            <strong>Indicador observável de progresso:</strong>{" "}
            {dim.observableIndicator}
          </p>
        </div>
      </div>
    </article>
  );
}

function StageReportBooklet({
  report,
  participantName,
  participantEmail,
  participantWhatsapp,
  dateStr,
  hideSensitivePersonalInfo,
  sectionNumberPrefix,
}: {
  report: StageExecutiveReport;
  participantName: string;
  participantEmail?: string;
  participantWhatsapp?: string;
  dateStr: string;
  hideSensitivePersonalInfo?: boolean;
  sectionNumberPrefix: string;
}) {
  const isPessoal = report.category === "pessoal";

  return (
    <section className="space-y-6">
      {/* CAPA E SUMÁRIO EXECUTIVO DA ETAPA */}
      <div className="id360-print-card bg-gradient-to-br from-[#35191f] via-[#4c202a] to-[#712e3a] text-white rounded-2xl p-6 md:p-8 shadow-sm print:bg-none print:bg-[#f7f2f3] print:text-[#2b161a] print:border print:border-[#712e3a]">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 mb-5 border-b border-white/15 print:border-[#d5c8cb]">
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-md bg-white/15 text-white print:bg-[#35191f] print:text-white mb-2">
              MÉTODO ID360 · {isPessoal ? "CADERNO 1 · RELATÓRIO PESSOAL" : "CADERNO 2 · RELATÓRIO PROFISSIONAL E DE LIDERANÇA"}
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold leading-tight !text-white print:!text-[#2b161a]">
              {isPessoal
                ? "Devolutiva de Desenvolvimento Pessoal"
                : "Devolutiva de Liderança e Atuação Profissional"}
            </h2>
            <p className="text-sm !text-white/90 print:!text-[#4f393d] mt-1">
              Participante: <strong className="!text-white print:!text-[#2b161a]">{participantName}</strong> · Data: {dateStr}
              {!hideSensitivePersonalInfo && participantEmail
                ? ` · E-mail: ${participantEmail}`
                : ""}
              {!hideSensitivePersonalInfo && participantWhatsapp
                ? ` · Contato: ${participantWhatsapp}`
                : ""}
              {hideSensitivePersonalInfo && (
                <span className="ml-2 inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-white/20 !text-white print:bg-[#e8dfe1] print:!text-[#35191f]">
                  Modo Compartilhável (dados pessoais omitidos)
                </span>
              )}
            </p>
          </div>

          <div className="bg-white/12 print:bg-white border border-white/20 print:border-[#712e3a] rounded-xl px-4 py-3 text-right">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-white/80 print:text-[#6e5a5e]">
              Índice Geral ({report.answeredTotal}/64 itens)
            </div>
            <div className="text-3xl font-extrabold">
              {report.formattedOverallIndex}
              <span className="text-sm font-normal opacity-80">/100</span>
            </div>
            <div className="text-xs font-semibold text-white/90 print:text-[#712e3a]">
              {report.bandLabel}
            </div>
          </div>
        </div>

        {/* SUMÁRIO DO CADERNO */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs bg-black/15 print:bg-white/90 rounded-xl p-4 border border-white/10 print:border-[#d5c8cb]">
          <div>
            <span className="font-bold block text-white/70 print:text-[#712e3a] uppercase">
              {sectionNumberPrefix}.1 Síntese Executiva
            </span>
            <span>Pontos de apoio, prioridades e guia de uso</span>
          </div>
          <div>
            <span className="font-bold block text-white/70 print:text-[#712e3a] uppercase">
              {sectionNumberPrefix}.2 Roda e Tabela ID360
            </span>
            <span>Gráfico de 8 eixos (0–100) e tabela descritiva</span>
          </div>
          <div>
            <span className="font-bold block text-white/70 print:text-[#712e3a] uppercase">
              {sectionNumberPrefix}.3 Análise por Dimensão
            </span>
            <span>Evidências nos itens, contexto, pressão e ação de 7 dias</span>
          </div>
          <div>
            <span className="font-bold block text-white/70 print:text-[#712e3a] uppercase">
              {sectionNumberPrefix}.4 Plano 30 / 60 / 90 Dias
            </span>
            <span>Roteiro prático centrado em 1 a 2 prioridades</span>
          </div>
        </div>
      </div>

      {/* SÍNTESE EXECUTIVA DE 1 PÁGINA */}
      <div className="id360-print-card bg-white border border-[#e3d9db] rounded-2xl p-6 shadow-xs print:shadow-none print:border-[#d5c8cb]">
        <div className="text-xs font-bold uppercase tracking-widest text-[#712e3a] mb-1">
          Seção {sectionNumberPrefix}.1 · Síntese Executiva de Uma Página
        </div>
        <h3 className="text-xl font-bold text-[#2b161a] mb-3">
          {report.executiveHeadline}
        </h3>
        <p className="text-sm md:text-base text-[#2f1d20] leading-relaxed mb-4">
          {report.executiveSummary}
        </p>

        {report.hasMissingData && report.missingDataNotice && (
          <div className="mb-4 p-3.5 rounded-xl bg-[#fbe9eb] border border-[#eab8c0] text-xs md:text-sm text-[#8c1d2e]">
            <strong>Aviso de Dados Ausentes:</strong> {report.missingDataNotice}
          </div>
        )}

        {report.hasPriorityTie && report.priorityTieNote && (
          <div className="mb-4 p-3.5 rounded-xl bg-[#fdf3e7] border border-[#edd0a8] text-xs md:text-sm text-[#78470d]">
            <strong>Critério de Desempate Aplicado:</strong>{" "}
            {report.priorityTieNote}
          </div>
        )}

        {/* 2 Pillars + 2 Priorities */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="bg-[#f4faf6] border border-[#c5e4d2] rounded-xl p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#1f5f3b] mb-2">
              {isPessoal
                ? "Principais Pontos de Apoio Pessoais"
                : "Comportamentos que Sustentam sua Liderança"}
            </div>
            <ul className="space-y-2 text-sm text-[#213d2c]">
              {report.supportPillars.map((d) => (
                <li key={d.code}>
                  <strong>
                    {d.code} · {d.name} ({d.formattedIndex}/100):
                  </strong>{" "}
                  {d.supportingItems[0]
                    ? `Sustentado por “${d.supportingItems[0].text}” (${d.supportingItems[0].rawValue}/5).`
                    : d.bandLabel}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#fdf6f7] border border-[#e7c6cc] rounded-xl p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#8c1d2e] mb-2">
              {isPessoal
                ? "Prioridades Pessoais de Desenvolvimento"
                : "Foco Prioritário de Desenvolvimento na Liderança"}
            </div>
            <ul className="space-y-2 text-sm text-[#3d1a20]">
              {report.priorityAreas.map((d) => (
                <li key={d.code}>
                  <strong>
                    {d.code} · {d.name} ({d.formattedIndex}/100):
                  </strong>{" "}
                  {d.frictionItems[0]
                    ? `Evidenciado em “${d.frictionItems[0].text}” (${d.frictionItems[0].rawValue}/5).`
                    : `Ação prioritária: ${d.sevenDayAction}`}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Reflexão Aberta ou Tratamento Explícito de Ausência */}
        {(!isPessoal || !hideSensitivePersonalInfo) && (
          <div className="mb-4 p-4 rounded-xl bg-[#faf7f8] border border-[#e5dcde]">
            <div className="text-xs font-bold uppercase tracking-wider text-[#712e3a] mb-1">
              Registro de Contexto e Reflexão Aberta do Participante
            </div>
            {report.hasReflection ? (
              <p className="text-sm text-[#2f1d20] italic">
                “{report.reflectionText}”
              </p>
            ) : (
              <p className="text-xs md:text-sm text-[#6e5a5e]">
                {report.reflectionNotice}
              </p>
            )}
          </div>
        )}

        {/* Orientação para usar a devolutiva */}
        <div className="p-4 rounded-xl bg-[#f6eff0] border border-[#dfcdd0] text-xs md:text-sm text-[#35191f]">
          <strong>Orientação para usar esta devolutiva:</strong>{" "}
          {report.howToUseGuide}
        </div>
      </div>

      {/* RODA + TABELA DE VALORES */}
      <div className="space-y-2">
        <div className="text-xs font-bold uppercase tracking-widest text-[#712e3a] px-1">
          Seção {sectionNumberPrefix}.2 · Gráfico Radial de 8 Eixos e Tabela de Valores (Escala ID360 0–100)
        </div>
        <ID360WheelChart
          title={
            isPessoal
              ? "Roda de Desenvolvimento Pessoal (8 Eixos)"
              : "Roda de Liderança e Atuação Profissional (8 Eixos)"
          }
          subtitle={
            isPessoal
              ? "Pontuações calculadas diretamente a partir das 64 afirmações da Etapa 1"
              : "Pontuações calculadas diretamente a partir das 64 afirmações da Etapa 2"
          }
          category={report.category}
          overallFormattedIndex={report.formattedOverallIndex}
          overallBandLabel={report.bandLabel}
          dimensions={report.dimensions}
        />
      </div>

      {/* ANÁLISE PROFUNDA DAS 8 DIMENSÕES */}
      <div className="space-y-4">
        <div className="px-1">
          <div className="text-xs font-bold uppercase tracking-widest text-[#712e3a]">
            Seção {sectionNumberPrefix}.3 · Análise Detalhada das 8 Dimensões ({isPessoal ? "Pessoais" : "Profissionais"})
          </div>
          <h3 className="text-xl font-bold text-[#2b161a]">
            Leitura Comportamental Fundamentada nos Itens Respondidos
          </h3>
        </div>

        {report.dimensions.map((dim) => (
          <StageDimensionCard
            key={dim.code}
            dim={dim}
            isProfessional={!isPessoal}
          />
        ))}
      </div>

      {/* PLANO 30 / 60 / 90 DIAS DA ETAPA */}
      <div className="id360-print-card bg-white border border-[#e3d9db] rounded-2xl p-6 shadow-xs print:shadow-none print:border-[#d5c8cb]">
        <div className="text-xs font-bold uppercase tracking-widest text-[#712e3a] mb-1">
          Seção {sectionNumberPrefix}.4 · Plano Prático de Desenvolvimento (30 / 60 / 90 Dias)
        </div>
        <h3 className="text-xl font-bold text-[#2b161a] mb-2">
          Ciclo Trimestral Focado em {report.priorityAreas[0].name} e{" "}
          {report.priorityAreas[1].name}
        </h3>
        <p className="text-xs md:text-sm text-[#6e5a5e] mb-4">
          Construído a partir das duas dimensões prioritárias e apoiado em{" "}
          <strong>{report.supportPillars[0].name}</strong> (
          {report.supportPillars[0].formattedIndex}/100).
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#faf7f8] border border-[#e5dcde] rounded-xl p-4">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#712e3a] text-white mb-2">
              30 Dias · Experimentação
            </span>
            <p className="text-sm text-[#2f1d20] leading-relaxed">
              {report.plan30}
            </p>
          </div>
          <div className="bg-[#faf7f8] border border-[#e5dcde] rounded-xl p-4">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#712e3a] text-white mb-2">
              60 Dias · Calibração
            </span>
            <p className="text-sm text-[#2f1d20] leading-relaxed">
              {report.plan60}
            </p>
          </div>
          <div className="bg-[#faf7f8] border border-[#e5dcde] rounded-xl p-4">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#35191f] text-white mb-2">
              90 Dias · Consolidação
            </span>
            <p className="text-sm text-[#2f1d20] leading-relaxed">
              {report.plan90}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function IntegratedCrossDomainBooklet({
  fullReport,
  participantName,
  dateStr,
}: {
  fullReport: FullID360EditorialReport;
  participantName: string;
  dateStr: string;
}) {
  return (
    <section className="space-y-6">
      {/* CAPA DA LEITURA INTEGRADA PESSOAL × LIDERANÇA */}
      <div className="id360-print-card bg-gradient-to-br from-[#2b1318] via-[#431c24] to-[#712e3a] text-white rounded-2xl p-6 md:p-8 shadow-sm print:bg-none print:bg-[#f7f2f3] print:text-[#2b161a] print:border print:border-[#712e3a]">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-4 border-b border-white/15 print:border-[#d5c8cb]">
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-md bg-white/15 text-white print:bg-[#35191f] print:text-white mb-2">
              MÉTODO ID360 · CADERNO 3 · DEVOLUTIVA INTEGRADA PESSOAL × LIDERANÇA
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold leading-tight !text-white print:!text-[#2b161a]">
              Leitura Integrada Pessoal × Liderança (128 Afirmações)
            </h2>
            <p className="text-sm !text-white/90 print:!text-[#4f393d] mt-1">
              Participante: <strong className="!text-white print:!text-[#2b161a]">{participantName}</strong> · Data: {dateStr}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="bg-white/12 print:bg-white border border-white/20 print:border-[#712e3a] rounded-xl px-3.5 py-2 text-right">
              <div className="text-[10px] uppercase tracking-wider !text-white/80 print:!text-[#6e5a5e]">
                Etapa 1 · Pessoal
              </div>
              <div className="text-xl font-extrabold !text-white print:!text-[#2b161a]">
                {fullReport.pessoal.formattedOverallIndex}/100
              </div>
            </div>
            <div className="bg-white/12 print:bg-white border border-white/20 print:border-[#712e3a] rounded-xl px-3.5 py-2 text-right">
              <div className="text-[10px] uppercase tracking-wider !text-white/80 print:!text-[#6e5a5e]">
                Etapa 2 · Liderança
              </div>
              <div className="text-xl font-extrabold !text-white print:!text-[#2b161a]">
                {fullReport.profissional.formattedOverallIndex}/100
              </div>
            </div>
            <div className="bg-white/20 print:bg-white border border-white/30 print:border-[#712e3a] rounded-xl px-4 py-2 text-right">
              <div className="text-[10px] uppercase tracking-wider font-bold !text-white/90 print:!text-[#6e5a5e]">
                Média Global ID360
              </div>
              <div className="text-2xl font-extrabold !text-white print:!text-[#2b161a]">
                {fullReport.formattedGlobalIndex}/100
              </div>
            </div>
          </div>
        </div>

        <h3 className="text-lg md:text-xl font-bold mb-2 !text-white print:!text-[#2b161a]">
          {fullReport.integratedHeadline}
        </h3>
        <p className="text-sm md:text-base !text-white/95 print:!text-[#2f1d20] leading-relaxed">
          {fullReport.integratedExecutiveText}
        </p>
      </div>

      {/* DUAS RODAS LADO A LADO EM TELAS LARGAS E EMPILHADAS NO CELULAR (SEM SOBREPOR EIXOS) */}
      <div className="space-y-2">
        <div className="px-1">
          <div className="text-xs font-bold uppercase tracking-widest text-[#712e3a]">
            Comparativo Visual Lado a Lado · Sem Sobreposição de Eixos Distintos
          </div>
          <h3 className="text-xl font-bold text-[#2b161a]">
            Roda de Desenvolvimento Pessoal × Roda de Liderança
          </h3>
          <p className="text-xs md:text-sm text-[#6e5a5e]">
            Como os 8 eixos pessoais e os 8 eixos profissionais avaliam domínios específicos, as duas rodas são apresentadas lado a lado para preservar a leitura fiel de cada dimensão.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ID360WheelChart
            title="Roda Pessoal (Etapa 1)"
            subtitle="8 dimensões de base pessoal (0 a 100)"
            category="pessoal"
            overallFormattedIndex={fullReport.pessoal.formattedOverallIndex}
            overallBandLabel={fullReport.pessoal.bandLabel}
            dimensions={fullReport.pessoal.dimensions}
            compact
            showTable={true}
          />
          <ID360WheelChart
            title="Roda de Liderança (Etapa 2)"
            subtitle="8 dimensões de atuação profissional (0 a 100)"
            category="profissional"
            overallFormattedIndex={fullReport.profissional.formattedOverallIndex}
            overallBandLabel={fullReport.profissional.bandLabel}
            dimensions={fullReport.profissional.dimensions}
            compact
            showTable={true}
          />
        </div>
      </div>

      {/* TABELA DE ANÁLISE CRUZADA COM AS 6 COLUNAS OBRIGATÓRIAS */}
      <div className="id360-print-card bg-white border border-[#e3d9db] rounded-2xl p-6 shadow-xs print:shadow-none print:border-[#d5c8cb]">
        <div className="text-xs font-bold uppercase tracking-widest text-[#712e3a] mb-1">
          Matriz de Cruzamento Pessoal × Liderança
        </div>
        <h3 className="text-xl font-bold text-[#2b161a] mb-2">
          Tabela de Análise Cruzada Fundamentada nos Itens Respondidos
        </h3>
        <p className="text-xs md:text-sm text-[#6e5a5e] mb-4">
          As relações abaixo são apresentadas como hipóteses de desenvolvimento sustentadas por itens específicos das duas etapas, acompanhadas de explicações contextuais alternativas e formas práticas de verificação.
        </p>

        <div className="overflow-x-auto border border-[#e3d9db] rounded-xl mb-6">
          <table className="w-full text-left border-collapse text-xs md:text-sm">
            <thead>
              <tr className="bg-[#35191f] text-white">
                <th className="py-3 px-3 font-bold min-w-[140px]">
                  Dimensão pessoal
                </th>
                <th className="py-3 px-3 font-bold min-w-[140px]">
                  Dimensão profissional
                </th>
                <th className="py-3 px-3 font-bold min-w-[210px]">
                  Evidências nos itens
                </th>
                <th className="py-3 px-3 font-bold min-w-[230px]">
                  Hipótese de relação
                </th>
                <th className="py-3 px-3 font-bold min-w-[190px]">
                  Outra explicação possível
                </th>
                <th className="py-3 px-3 font-bold min-w-[190px]">
                  Como verificar
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e8dfe1]">
              {fullReport.crossings.map((row) => (
                <tr key={row.id} className="align-top hover:bg-[#fcfafa]">
                  <td className="py-3 px-3 font-semibold text-[#2b161a]">
                    <div>{row.personalDimName}</div>
                    <div className="text-xs font-extrabold text-[#712e3a] mt-0.5">
                      {row.personalFormattedIndex}/100
                    </div>
                    <span
                      className={`mt-1.5 inline-block text-[10px] font-bold px-2 py-0.5 rounded border ${getCrossingBadgeClasses(row.type)}`}
                    >
                      {row.typeLabel}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-semibold text-[#2b161a]">
                    <div>{row.professionalDimName}</div>
                    <div className="text-xs font-extrabold text-[#35191f] mt-0.5">
                      {row.professionalFormattedIndex}/100
                    </div>
                  </td>
                  <td className="py-3 px-3 text-xs text-[#2f1d20] leading-relaxed">
                    <div>{row.itemEvidences}</div>
                    {row.contraryEvidence && (
                      <div className="mt-1.5 p-1.5 rounded bg-[#fdf6ec] border border-[#ebd3b0] text-[#5c3709]">
                        {row.contraryEvidence}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-3 text-xs text-[#2f1d20] leading-relaxed">
                    {row.relationshipHypothesis}
                  </td>
                  <td className="py-3 px-3 text-xs text-[#4f393d] leading-relaxed">
                    {row.alternativeExplanation}
                  </td>
                  <td className="py-3 px-3 text-xs text-[#2b161a] font-medium leading-relaxed">
                    {row.howToVerify}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Narrativa detalhada dos cruzamentos: resposta observada -> hipótese -> situação -> forma de verificar */}
        <div className="space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#712e3a]">
            Detalhamento dos Cruzamentos (Resposta Observada → Hipótese → Contexto → Verificação)
          </div>
          {fullReport.crossings.map((row, idx) => (
            <div
              key={row.id}
              className="p-4 rounded-xl bg-[#faf7f8] border border-[#e5dcde]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <h4 className="font-bold text-sm md:text-base text-[#2b161a]">
                  Cruzamento {idx + 1}: {row.personalDimName} (
                  {row.personalFormattedIndex}/100) × {row.professionalDimName} (
                  {row.professionalFormattedIndex}/100)
                </h4>
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-md border ${getCrossingBadgeClasses(row.type)}`}
                >
                  {row.typeLabel}
                </span>
              </div>
              <p className="text-xs md:text-sm text-[#2f1d20] leading-relaxed">
                {row.fullEditorialParagraph}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* PLANO ÚNICO INTEGRADO DE 30, 60 E 90 DIAS */}
      <div className="id360-print-card bg-white border border-[#e3d9db] rounded-2xl p-6 shadow-xs print:shadow-none print:border-[#d5c8cb]">
        <div className="text-xs font-bold uppercase tracking-widest text-[#712e3a] mb-1">
          Plano Único de Desenvolvimento Integrado (30 / 60 / 90 Dias)
        </div>
        <h3 className="text-xl font-bold text-[#2b161a] mb-2">
          Roteiro Integrado Pessoal × Liderança para até Duas Prioridades
        </h3>
        <p className="text-xs md:text-sm text-[#6e5a5e] mb-5">
          Integra o desenvolvimento pessoal e a prática de liderança em um único plano trimestral com comportamento-alvo, situação real, frequência, indicador observável, coleta de feedback e critérios de progresso.
        </p>

        <div className="space-y-5">
          {fullReport.integratedPlan.map((plan) => (
            <div
              key={plan.priorityNumber}
              className="border border-[#dcc9cc] rounded-2xl p-5 bg-[#fcfafa]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#ebe2e4]">
                <div>
                  <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#35191f] text-white mr-2">
                    Prioridade Integrada #{plan.priorityNumber}
                  </span>
                  <span className="text-xs font-bold text-[#712e3a]">
                    {plan.relatedDimensions}
                  </span>
                  <h4 className="text-lg font-bold text-[#2b161a] mt-1">
                    {plan.title}
                  </h4>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
                <div className="bg-white border border-[#e5dcde] rounded-xl p-3.5">
                  <div className="text-xs font-bold uppercase text-[#712e3a] mb-1">
                    Comportamento-Alvo
                  </div>
                  <p className="text-[#2f1d20] leading-relaxed">
                    {plan.targetBehavior}
                  </p>
                </div>
                <div className="bg-white border border-[#e5dcde] rounded-xl p-3.5">
                  <div className="text-xs font-bold uppercase text-[#712e3a] mb-1">
                    Situação Real de Prática & Frequência
                  </div>
                  <p className="text-[#2f1d20] leading-relaxed">
                    <strong>Situação:</strong> {plan.practiceSituation}
                  </p>
                  <p className="text-[#4f393d] text-xs mt-1.5">
                    <strong>Frequência:</strong> {plan.frequency}
                  </p>
                </div>
                <div className="bg-white border border-[#e5dcde] rounded-xl p-3.5">
                  <div className="text-xs font-bold uppercase text-[#712e3a] mb-1">
                    Indicador Observável
                  </div>
                  <p className="text-[#2f1d20] leading-relaxed">
                    {plan.observableIndicator}
                  </p>
                </div>
                <div className="bg-white border border-[#e5dcde] rounded-xl p-3.5">
                  <div className="text-xs font-bold uppercase text-[#712e3a] mb-1">
                    Forma de Colher Feedback
                  </div>
                  <p className="text-[#2f1d20] leading-relaxed">
                    {plan.feedbackMethod}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs md:text-sm">
                <div className="bg-[#f6eff0] border border-[#dfcdd0] rounded-xl p-3.5">
                  <div className="font-extrabold text-[#712e3a] mb-1">
                    Critério aos 30 Dias
                  </div>
                  <p className="text-[#2f1d20] leading-relaxed">
                    {plan.evaluationCriteria.days30}
                  </p>
                </div>
                <div className="bg-[#f6eff0] border border-[#dfcdd0] rounded-xl p-3.5">
                  <div className="font-extrabold text-[#712e3a] mb-1">
                    Critério aos 60 Dias
                  </div>
                  <p className="text-[#2f1d20] leading-relaxed">
                    {plan.evaluationCriteria.days60}
                  </p>
                </div>
                <div className="bg-[#f6eff0] border border-[#dfcdd0] rounded-xl p-3.5">
                  <div className="font-extrabold text-[#35191f] mb-1">
                    Critério aos 90 Dias
                  </div>
                  <p className="text-[#2f1d20] leading-relaxed">
                    {plan.evaluationCriteria.days90}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* NOTA METODOLÓGICA, LIMITES DE INTERPRETAÇÃO E PRIVACIDADE */}
      <div className="id360-print-card bg-[#faf7f8] border border-[#dfd3d6] rounded-2xl p-5 text-xs md:text-sm text-[#4f393d] leading-relaxed">
        <div className="font-bold uppercase tracking-wider text-[#712e3a] mb-1">
          Nota Metodológica, Escopo Descritivo e Privacidade · MÉTODO ID360
        </div>
        <p>{fullReport.methodologicalNote}</p>
      </div>
    </section>
  );
}

export function ID360EditorialReports({
  mode,
  participantName,
  participantEmail,
  participantWhatsapp,
  dateStr,
  personalReport,
  fullReport,
  onContinueToProfessional,
  onExportJSON,
  onRestart,
}: ID360EditorialReportsProps) {
  const [activeTab, setActiveTab] = useState<EditorialReportTab>(
    mode === "full_360" ? "integrado_360" : "pessoal"
  );
  // By default, shareable professional report omits phone, email, and sensitive personal crossings
  const [shareableProfMode, setShareableProfMode] = useState<boolean>(true);

  const triggerPdfPrint = (targetTab: EditorialReportTab) => {
    setActiveTab(targetTab);
    setTimeout(() => {
      window.print();
    }, 120);
  };

  return (
    <div className="space-y-6">
      {/* BARRA DE NAVEGAÇÃO DE RELATÓRIOS E EXPORTAÇÃO PDF (Oculta na impressão) */}
      <div className="no-print bg-white border border-[#e3d9db] rounded-2xl p-4 md:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#712e3a]">
              Central de Devolutivas & Exportação PDF · MÉTODO ID360
            </span>
            <h3 className="text-lg md:text-xl font-bold text-[#2b161a]">
              {mode === "stage1_only"
                ? "Etapa 1 Concluída · Relatório Pessoal Disponível"
                : "Avaliação 360° Concluída · 3 Cadernos Disponíveis para Leitura e Exportação"}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onExportJSON && (
              <button
                type="button"
                onClick={onExportJSON}
                className="px-3.5 py-2 rounded-xl text-xs font-bold border border-[#d6c5c8] bg-[#faf7f8] text-[#35191f] hover:bg-[#f1e9eb] cursor-pointer transition"
              >
                Exportar JSON (Compatível)
              </button>
            )}
            {mode === "stage1_only" && onContinueToProfessional && (
              <button
                type="button"
                onClick={onContinueToProfessional}
                className="px-4 py-2 rounded-xl text-xs md:text-sm font-extrabold bg-[#712e3a] text-white hover:bg-[#5b232d] cursor-pointer transition shadow-xs"
              >
                Iniciar Etapa 2: Profissional (64 perguntas) →
              </button>
            )}
            {onRestart && (
              <button
                type="button"
                onClick={onRestart}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#e3d9db] text-[#6e5a5e] hover:text-[#2b161a] cursor-pointer"
              >
                Nova Avaliação
              </button>
            )}
          </div>
        </div>

        {/* SELETOR DE PRÉVIA DE CADERNO NA TELA */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#eee7e8]">
          <div className="flex flex-wrap gap-2" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "pessoal"}
              onClick={() => setActiveTab("pessoal")}
              className={`px-3.5 py-2 rounded-xl text-xs md:text-sm font-bold cursor-pointer transition ${
                activeTab === "pessoal"
                  ? "bg-[#712e3a] text-white shadow-xs"
                  : "bg-[#f6eff0] text-[#4f393d] hover:bg-[#ecdfe1]"
              }`}
            >
              1. Relatório Pessoal ({personalReport.formattedOverallIndex}/100)
            </button>

            {mode === "full_360" && fullReport && (
              <>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "profissional"}
                  onClick={() => setActiveTab("profissional")}
                  className={`px-3.5 py-2 rounded-xl text-xs md:text-sm font-bold cursor-pointer transition ${
                    activeTab === "profissional"
                      ? "bg-[#712e3a] text-white shadow-xs"
                      : "bg-[#f6eff0] text-[#4f393d] hover:bg-[#ecdfe1]"
                  }`}
                >
                  2. Relatório Profissional (
                  {fullReport.profissional.formattedOverallIndex}/100)
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "integrado_360"}
                  onClick={() => setActiveTab("integrado_360")}
                  className={`px-3.5 py-2 rounded-xl text-xs md:text-sm font-bold cursor-pointer transition ${
                    activeTab === "integrado_360"
                      ? "bg-[#712e3a] text-white shadow-xs"
                      : "bg-[#f6eff0] text-[#4f393d] hover:bg-[#ecdfe1]"
                  }`}
                >
                  3. Leitura Integrada Pessoal × Liderança
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "completo_pdf"}
                  onClick={() => setActiveTab("completo_pdf")}
                  className={`px-3.5 py-2 rounded-xl text-xs md:text-sm font-bold cursor-pointer transition ${
                    activeTab === "completo_pdf"
                      ? "bg-[#35191f] text-white shadow-xs"
                      : "bg-[#f6eff0] text-[#4f393d] hover:bg-[#ecdfe1]"
                  }`}
                >
                  4. Prévia PDF Completo (Todos os 3 Cadernos)
                </button>
              </>
            )}
          </div>

          {/* BOTÕES DE EXPORTAÇÃO EM PDF */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => triggerPdfPrint("pessoal")}
              className="px-3 py-1.5 rounded-lg text-xs font-bold border border-[#712e3a] text-[#712e3a] hover:bg-[#f6eff0] cursor-pointer"
            >
              PDF · Relatório Pessoal
            </button>

            {mode === "full_360" && fullReport && (
              <>
                <button
                  type="button"
                  onClick={() => triggerPdfPrint("profissional")}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border border-[#712e3a] text-[#712e3a] hover:bg-[#f6eff0] cursor-pointer"
                >
                  PDF · Relatório Profissional
                </button>
                <button
                  type="button"
                  onClick={() => triggerPdfPrint("completo_pdf")}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-extrabold bg-[#35191f] text-white hover:bg-[#4e242d] cursor-pointer"
                >
                  PDF Completo · Pessoal + Profissional + Integrado
                </button>
              </>
            )}
          </div>
        </div>

        {/* CONTROLE DE PRIVACIDADE DO RELATÓRIO PROFISSIONAL COMPARTILHÁVEL */}
        {mode === "full_360" &&
          (activeTab === "profissional" || activeTab === "completo_pdf") && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#f2ecee] text-xs text-[#4f393d]">
              <label className="flex items-center gap-2 cursor-pointer select-none font-medium">
                <input
                  type="checkbox"
                  checked={shareableProfMode}
                  onChange={(e) => setShareableProfMode(e.target.checked)}
                  className="rounded accent-[#712e3a]"
                />
                <span>
                  <strong>Exportação Profissional Compartilhável:</strong> omitir
                  telefone, e-mail, notas pessoais, reflexões pessoais e
                  cruzamentos sensíveis no Relatório Profissional individual.
                </span>
              </label>
            </div>
          )}
      </div>

      {/* CONTEÚDO DO RELATÓRIO SELECIONADO */}
      {activeTab === "pessoal" && (
        <StageReportBooklet
          report={personalReport}
          participantName={participantName}
          participantEmail={participantEmail}
          participantWhatsapp={participantWhatsapp}
          dateStr={dateStr}
          hideSensitivePersonalInfo={false}
          sectionNumberPrefix="1"
        />
      )}

      {mode === "full_360" && fullReport && activeTab === "profissional" && (
        <StageReportBooklet
          report={fullReport.profissional}
          participantName={participantName}
          participantEmail={participantEmail}
          participantWhatsapp={participantWhatsapp}
          dateStr={dateStr}
          hideSensitivePersonalInfo={shareableProfMode}
          sectionNumberPrefix="2"
        />
      )}

      {mode === "full_360" && fullReport && activeTab === "integrado_360" && (
        <IntegratedCrossDomainBooklet
          fullReport={fullReport}
          participantName={participantName}
          dateStr={dateStr}
        />
      )}

      {mode === "full_360" && fullReport && activeTab === "completo_pdf" && (
        <div className="space-y-12">
          <StageReportBooklet
            report={fullReport.pessoal}
            participantName={participantName}
            participantEmail={participantEmail}
            participantWhatsapp={participantWhatsapp}
            dateStr={dateStr}
            hideSensitivePersonalInfo={false}
            sectionNumberPrefix="1"
          />
          <div className="id360-page-break" />
          <StageReportBooklet
            report={fullReport.profissional}
            participantName={participantName}
            participantEmail={participantEmail}
            participantWhatsapp={participantWhatsapp}
            dateStr={dateStr}
            hideSensitivePersonalInfo={shareableProfMode}
            sectionNumberPrefix="2"
          />
          <div className="id360-page-break" />
          <IntegratedCrossDomainBooklet
            fullReport={fullReport}
            participantName={participantName}
            dateStr={dateStr}
          />
        </div>
      )}
    </div>
  );
}
