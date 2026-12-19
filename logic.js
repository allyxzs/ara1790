// ARA 1790 — MoveBreak Arena: pure game/break logic.
// No DOM here, so tests/logic.test.mjs can exercise everything in Node.

export const EXERCISES = [
  "exJumpingJacks",
  "exSquats",
  "exArmCircles",
  "exMarch",
  "exSideSteps",
  "exStretch",
];

export const BREAK_LENGTHS = [60, 180, 300]; // seconds
export const EXERCISE_SECONDS = 30;
export const REST_SECONDS = 10;
export const GAME_SECONDS = 30;
export const DAILY_GOAL_MINUTES = 10;

/** Plan a break: alternating exercise/rest blocks filling totalSeconds. */
export function planBreak(totalSeconds) {
  const blocks = [];
  let remaining = totalSeconds;
  let index = 0;
  while (remaining > 0) {
    const exercise = Math.min(EXERCISE_SECONDS, remaining);
    blocks.push({ kind: "exercise", exercise: EXERCISES[index % EXERCISES.length], seconds: exercise });
    remaining -= exercise;
    index += 1;
    if (remaining > 0) {
      const rest = Math.min(REST_SECONDS, remaining);
      blocks.push({ kind: "rest", exercise: null, seconds: rest });
      remaining -= rest;
    }
  }
  return blocks;
}

export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(s / 60);
  const seconds = s % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/** Points for a target hit: faster is better, combos multiply. */
export function scoreForHit(reactionMs, combo) {
  if (reactionMs < 0) return 0;
  const base = reactionMs <= 350 ? 30 : reactionMs <= 600 ? 20 : reactionMs <= 1000 ? 10 : 5;
  const multiplier = 1 + Math.min(combo, 10) * 0.1;
  return Math.round(base * multiplier);
}

/** Where the next target appears, kept inside the arena (percent coords). */
export function targetPosition(random = Math.random) {
  return {
    x: 8 + random() * 84,
    y: 10 + random() * 76,
  };
}

/** How long a target stays before it counts as a miss, by game progress. */
export function targetLifetimeMs(elapsedSeconds) {
  return Math.max(650, 1400 - elapsedSeconds * 22);
}

export function goalProgress(todayMinutes, goal = DAILY_GOAL_MINUTES) {
  if (goal <= 0) return 1;
  return Math.min(1, Math.max(0, todayMinutes / goal));
}

/** Merge a finished break into saved stats. Pure: returns a new object. */
export function applyBreak(stats, minutes, todayKey) {
  const next = {
    totalMinutes: (stats.totalMinutes || 0) + minutes,
    breaksDone: (stats.breaksDone || 0) + 1,
    bestScore: stats.bestScore || 0,
    byDay: { ...(stats.byDay || {}) },
  };
  next.byDay[todayKey] = (next.byDay[todayKey] || 0) + minutes;
  return next;
}

export function applyGameScore(stats, score) {
  return { ...stats, bestScore: Math.max(stats.bestScore || 0, score) };
}
