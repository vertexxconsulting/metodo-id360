import test from "node:test";
import assert from "node:assert/strict";
import { BANK } from "./id360Data";
import {
  analyzeCategory,
  analyzeDimension,
  analyzeFull360,
} from "./id360Analysis";
import {
  buildStageExecutiveReport,
  evaluateDimensionDetailed,
  formatPtBrNumber,
  generateFullID360EditorialReport,
  parseImportedEvaluationJSON,
} from "./id360ReportEngine";
import { ID360_REVIEW_PRESETS } from "./id360Presets";

function buildIdealAnswers(category: "pessoal" | "profissional"): Record<string, number> {
  const answers: Record<string, number> = {};
  BANK[category].forEach((dim, di) => {
    dim.items.forEach((item, ii) => {
      answers[`${di}-${ii}`] = item.reverse ? 1 : 5;
    });
  });
  return answers;
}

function buildChallengingAnswers(category: "pessoal" | "profissional"): Record<string, number> {
  const answers: Record<string, number> = {};
  BANK[category].forEach((dim, di) => {
    dim.items.forEach((item, ii) => {
      answers[`${di}-${ii}`] = item.reverse ? 5 : 1;
    });
  });
  return answers;
}

test("analyzeDimension scores ideal answers as 100 and Ponto de Apoio Consolidado", () => {
  const answers = buildIdealAnswers("pessoal");
  const result = analyzeDimension("pessoal", 0, answers);

  assert.equal(result.index, 100);
  assert.equal(result.band, "ponto_forte");
  assert.equal(result.isComplete, true);
  assert.equal(result.answeredCount, 8);
  assert.equal(result.frictionItems.length, 0);
  assert.equal(result.strongestItems.length, 2);
});

test("analyzeDimension detects tension pattern when affirmative=5 and reactive=5 (adjusted=1)", () => {
  const answers: Record<string, number> = {};
  BANK.pessoal[1].items.forEach((item, ii) => {
    answers[`1-${ii}`] = 5;
  });

  const result = analyzeDimension("pessoal", 1, answers);
  assert.equal(result.index, 50);
  assert.equal(result.affirmativeMean, 5);
  assert.equal(result.reactiveMean, 1);
  assert.match(result.patternNote, /tensão sob pressão/i);
  assert.equal(result.frictionItems.length, 2);
});

test("Validation 1: Etapa 1 concluída gera relatório pessoal completo com divergência interna e desempate", () => {
  const preset1 = ID360_REVIEW_PRESETS.find((p) => p.id === "stage1_only")!;
  assert.ok(preset1);

  const personalReport = buildStageExecutiveReport(
    "pessoal",
    preset1.answers.pessoal,
    preset1.reflections.pessoal
  );

  assert.equal(personalReport.answeredTotal, 64);
  assert.equal(personalReport.missingTotal, 0);
  assert.equal(personalReport.hasMissingData, false);
  assert.equal(personalReport.dimensions.length, 8);

  // Divergência interna em Limites e autonomia (dimIndex 4: 50,0)
  const limites = personalReport.dimensions[4];
  assert.equal(limites.name, "Limites e autonomia");
  assert.equal(limites.formattedIndex, "50,0");
  assert.equal(limites.hasDivergence, true);
  assert.ok(limites.divergenceNote);
  assert.match(limites.divergenceNote!, /respostas em direções distintas/);

  // Empate técnico na faixa de prioridade (Limites e autonomia 50,0 vs Controle e flexibilidade 50,0)
  assert.equal(personalReport.hasPriorityTie, true);
  assert.ok(personalReport.priorityTieNote);
  // Limites e autonomia tem 4 itens de atrito (notas 1 e 2) enquanto Controle e flexibilidade tem 0 (todos 3/5)
  assert.equal(personalReport.priorityAreas[1].name, "Limites e autonomia");
});

test("Validation 2, 4 & 5: Caso de regressão completo 360° (Identidade e autoestima 46,9 × Delegação e autonomia 93,8 + pontuação máxima 100,0)", () => {
  const preset2 = ID360_REVIEW_PRESETS.find((p) => p.id === "regression_full_360")!;
  assert.ok(preset2);

  const fullReport = generateFullID360EditorialReport(
    preset2.answers.pessoal,
    preset2.answers.profissional,
    preset2.reflections
  );

  // Verifica Identidade e autoestima = 46,9
  const identidade = fullReport.pessoal.dimensions[0];
  assert.equal(identidade.name, "Identidade e autoestima");
  assert.equal(identidade.index, 46.9);
  assert.equal(identidade.formattedIndex, "46,9");
  assert.equal(identidade.hasDivergence, true);

  // Verifica pontuação máxima = 100,0 em Propósito e valores
  const proposito = fullReport.pessoal.dimensions[7];
  assert.equal(proposito.name, "Propósito e valores");
  assert.equal(proposito.index, 100);
  assert.equal(proposito.formattedIndex, "100,0");

  // Verifica Delegação e autonomia = 93,8
  const delegacao = fullReport.profissional.dimensions[1];
  assert.equal(delegacao.name, "Delegação e autonomia");
  assert.equal(delegacao.index, 93.8);
  assert.equal(delegacao.formattedIndex, "93,8");
  assert.equal(delegacao.frictionItems.length, 0);

  // Verifica cruzamento assimétrico entre Identidade e autoestima (46,9) e Delegação e autonomia (93,8)
  const asymRow = fullReport.crossings.find(
    (c) =>
      c.personalDimName === "Identidade e autoestima" &&
      c.professionalDimName === "Delegação e autonomia"
  );
  assert.ok(asymRow, "Deve existir linha de cruzamento entre Identidade e autoestima (46,9) e Delegação e autonomia (93,8)");
  assert.equal(asymRow!.personalFormattedIndex, "46,9");
  assert.equal(asymRow!.professionalFormattedIndex, "93,8");
  assert.equal(asymRow!.type, "assimetria_etapas");
  // Deve preservar a força profissional em Delegação e autonomia sem inventar prejuízo não sustentado por item
  assert.match(
    asymRow!.relationshipHypothesis,
    /força consolidada em Delegação e autonomia \(93,8\/100/
  );
  assert.match(
    asymRow!.relationshipHypothesis,
    /integralmente preservada e reconhecida como ponto forte/
  );
});

test("Validation 3 & 6: Importação de JSON legado com reflexões em branco e cruzamento sem evidência suficiente", () => {
  const preset3 = ID360_REVIEW_PRESETS.find(
    (p) => p.id === "legacy_json_blank_reflection"
  )!;
  assert.ok(preset3.rawLegacyJson);

  const imported = parseImportedEvaluationJSON(preset3.rawLegacyJson!);
  assert.equal(imported.isLegacyFormat, true);
  assert.equal(imported.personalCount, 64);
  assert.equal(imported.professionalCount, 64);
  assert.equal(imported.reflections.pessoal, "");
  assert.equal(imported.reflections.profissional, "");

  const fullReport = generateFullID360EditorialReport(
    imported.answers.pessoal,
    imported.answers.profissional,
    imported.reflections
  );

  // Tratamento explícito de reflexões em branco
  assert.equal(fullReport.pessoal.hasReflection, false);
  assert.match(
    fullReport.pessoal.reflectionNotice,
    /Nenhuma situação ou reflexão aberta foi registrada/
  );
  assert.equal(fullReport.profissional.hasReflection, false);

  // Verifica se há cruzamento sinalizado como sem evidência suficiente nos itens
  const insufficientRow = fullReport.crossings.find(
    (c) => !c.hasSufficientEvidence
  );
  assert.ok(
    insufficientRow,
    "Deve sinalizar explicitamente quando um cruzamento não tem evidência suficiente nos itens"
  );
  assert.equal(insufficientRow!.type, "evidencia_insuficiente");
  assert.match(
    insufficientRow!.relationshipHypothesis,
    /não está sustentado pelos dados disponíveis nesta aplicação/
  );
});

test("Validation 7: Consistência entre notas do motor, formatação pt-BR e orientação de itens invertidos", () => {
  // Verifica orientação de item invertido: raw=5 em item reverse=true deve resultar em adjustedValue=1
  const dimReport = evaluateDimensionDetailed("pessoal", 0, {
    "0-0": 5, // reverse: false -> adjusted = 5
    "0-1": 5, // reverse: true  -> adjusted = 1
  });
  const directItem = dimReport.items[0];
  const reverseItem = dimReport.items[1];
  assert.equal(directItem.reverse, false);
  assert.equal(directItem.adjustedValue, 5);
  assert.equal(reverseItem.reverse, true);
  assert.equal(reverseItem.adjustedValue, 1);
  assert.equal(dimReport.answeredCount, 2);
  assert.equal(dimReport.missingCount, 6);
  assert.equal(dimReport.formattedIndex, formatPtBrNumber(dimReport.index, 1));
});
