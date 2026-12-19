import { test } from "node:test";
import assert from "node:assert/strict";
import {
  planBreak, formatTime, scoreForHit, targetPosition, targetLifetimeMs,
  goalProgress, applyBreak, applyGameScore, EXERCISES,
} from "../logic.js";

test("planBreak fills the requested length with exercise/rest blocks", () => {
  for (const total of [60, 180, 300]) {
    const plan = planBreak(total);
    assert.equal(plan.reduce((sum, b) => sum + b.seconds, 0), total);
    assert.equal(plan[0].kind, "exercise");
    for (const block of plan) {
      if (block.kind === "exercise") assert.ok(EXERCISES.includes(block.exercise));
      else assert.equal(block.exercise, null);
    }
  }
});

test("planBreak rotates through different exercises", () => {
  const exercises = planBreak(300).filter((b) => b.kind === "exercise").map((b) => b.exercise);
  assert.ok(new Set(exercises).size >= 4);
});

test("formatTime renders m:ss and clamps negatives", () => {
  assert.equal(formatTime(0), "0:00");
  assert.equal(formatTime(61), "1:01");
  assert.equal(formatTime(300), "5:00");
  assert.equal(formatTime(-5), "0:00");
});

test("scoreForHit rewards speed and combos", () => {
  assert.ok(scoreForHit(300, 0) > scoreForHit(900, 0));
  assert.ok(scoreForHit(300, 5) > scoreForHit(300, 0));
  assert.equal(scoreForHit(-1, 3), 0);
});

test("targetPosition stays inside the arena", () => {
  for (const value of [0, 0.5, 0.999]) {
    const pos = targetPosition(() => value);
    assert.ok(pos.x >= 8 && pos.x <= 92);
    assert.ok(pos.y >= 10 && pos.y <= 86);
  }
});

test("targets get faster as the game goes on, with a floor", () => {
  assert.ok(targetLifetimeMs(20) < targetLifetimeMs(0));
  assert.equal(targetLifetimeMs(1000), 650);
});

test("goalProgress clamps between 0 and 1", () => {
  assert.equal(goalProgress(0), 0);
  assert.equal(goalProgress(5, 10), 0.5);
  assert.equal(goalProgress(99, 10), 1);
});

test("applyBreak accumulates minutes per day without mutating input", () => {
  const before = { totalMinutes: 4, breaksDone: 1, bestScore: 120, byDay: { "2026-12-18": 4 } };
  const after = applyBreak(before, 3, "2026-12-18");
  assert.equal(after.totalMinutes, 7);
  assert.equal(after.breaksDone, 2);
  assert.equal(after.byDay["2026-12-18"], 7);
  assert.equal(before.totalMinutes, 4);
});

test("applyGameScore only raises the best score", () => {
  assert.equal(applyGameScore({ bestScore: 100 }, 80).bestScore, 100);
  assert.equal(applyGameScore({ bestScore: 100 }, 150).bestScore, 150);
});
