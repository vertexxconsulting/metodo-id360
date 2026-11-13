import test from "node:test";
import assert from "node:assert/strict";
import { BANK } from "./id360Data";
import {
  analyzeCategory,
  analyzeDimension,
  analyzeFull360,
} from "./id360Analysis";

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
    // User agrees strongly with BOTH positive statements AND negative/reactive statements
    answers[`1-${ii}`] = 5;
  });

  const result = analyzeDimension("pessoal", 1, answers);
  assert.equal(result.index, 50);
  assert.equal(result.affirmativeMean, 5);
  assert.equal(result.reactiveMean, 1);
  assert.match(result.patternNote, /tensão sob pressão/i);
  assert.equal(result.frictionItems.length, 2);
});

test("analyzeDimension tracks partial completion accurately", () => {
  const partial: Record<string, number> = { "0-0": 5, "0-1": 2 };
  const result = analyzeDimension("pessoal", 0, partial);
  assert.equal(result.answeredCount, 2);
  assert.equal(result.isComplete, false);
});

test("analyzeCategory tailors narrative and plan to specific low answers", () => {
  const answers = buildIdealAnswers("profissional");
  // Make dimension 1 (Delegação e autonomia) very challenging
  BANK.profissional[1].items.forEach((item, ii) => {
    answers[`1-${ii}`] = item.reverse ? 5 : 1;
  });

  const result = analyzeCategory("profissional", answers);
  assert.equal(result.focusAreas[0].name, "Delegação e autonomia");
  assert.equal(result.focusAreas[0].index, 0);
  assert.match(result.narrative, /contraste expressivo/i);
  assert.match(result.plan30, /Delegação e autonomia/);
  assert.ok(result.topFrictionItems.length > 0);
});

test("analyzeFull360 detects cross-domain imbalance when profissional >> pessoal", () => {
  const personal = buildChallengingAnswers("pessoal");
  const professional = buildIdealAnswers("profissional");

  const full = analyzeFull360(personal, professional);
  assert.equal(full.pessoal.overallIndex, 0);
  assert.equal(full.profissional.overallIndex, 100);
  assert.equal(full.globalIndex, 50);
  assert.match(full.crossBalanceHeadline, /acima da base pessoal/i);
  assert.equal(full.crossConnections.length, 2);
});
