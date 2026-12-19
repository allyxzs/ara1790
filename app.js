// ARA 1790 — MoveBreak Arena
// Guided movement breaks + reaction game + local progress.
// Trilingual (en default, pt-BR, es), preference saved, local-first.

import { STRINGS, t, isSupportedLanguage, DEFAULT_LANGUAGE } from "./i18n.js";
import {
  planBreak, formatTime, scoreForHit, targetPosition, targetLifetimeMs,
  goalProgress, applyBreak, applyGameScore, GAME_SECONDS, DAILY_GOAL_MINUTES,
} from "./logic.js";

const LANG_KEY = "ara1790-lang";
const STATS_KEY = "ara1790-stats";

let lang = localStorage.getItem(LANG_KEY);
if (!isSupportedLanguage(lang)) lang = DEFAULT_LANGUAGE;

function loadStats() {
  try {
    return JSON.parse(localStorage.getItem(STATS_KEY)) || {};
  } catch {
    return {};
  }
}
let stats = loadStats();
function saveStats() {
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}
function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

// ---------- i18n ----------
const langSelect = document.getElementById("langSelect");
function applyLanguage() {
  document.documentElement.lang = lang;
  document.title = t(lang, "title");
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(lang, el.dataset.i18n);
  });
  langSelect.value = lang;
  renderBreakIdle();
  renderProgress();
  document.getElementById("gameBest").textContent = stats.bestScore || 0;
}
langSelect.addEventListener("change", () => {
  lang = langSelect.value;
  localStorage.setItem(LANG_KEY, lang);
  applyLanguage();
});

// ---------- Tabs ----------
const panels = {
  break: document.getElementById("panelBreak"),
  game: document.getElementById("panelGame"),
  progress: document.getElementById("panelProgress"),
};
const tabButtons = {
  break: document.getElementById("tabBreakBtn"),
  game: document.getElementById("tabGameBtn"),
  progress: document.getElementById("tabProgressBtn"),
};
function showPanel(name) {
  for (const key of Object.keys(panels)) {
    panels[key].classList.toggle("hidden", key !== name);
    tabButtons[key].classList.toggle("active", key === name);
  }
  if (name === "progress") renderProgress();
}
tabButtons.break.addEventListener("click", () => showPanel("break"));
tabButtons.game.addEventListener("click", () => showPanel("game"));
tabButtons.progress.addEventListener("click", () => showPanel("progress"));

// ---------- Movement break ----------
const mover = document.getElementById("mover");
const exerciseLabel = document.getElementById("exerciseLabel");
const exerciseCount = document.getElementById("exerciseCount");
const breakTimer = document.getElementById("breakTimer");
const breakProgress = document.getElementById("breakProgress");
const breakStartBtn = document.getElementById("breakStartBtn");

const EXERCISE_CLASS = {
  exJumpingJacks: "ex-jumping",
  exSquats: "ex-squats",
  exArmCircles: "ex-circles",
  exMarch: "ex-march",
  exSideSteps: "ex-side",
  exStretch: "ex-stretch",
};

let breakSeconds = 60;
let breakPlan = [];
let breakBlock = 0;
let breakLeftInBlock = 0;
let breakElapsed = 0;
let breakRunning = false;
let breakInterval = null;

document.querySelectorAll(".length-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".length-chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    breakSeconds = Number(chip.dataset.seconds);
    resetBreak();
  });
});

function renderBreakIdle() {
  if (breakRunning) return;
  exerciseLabel.textContent = t(lang, "ready");
  exerciseCount.textContent = "";
  breakTimer.textContent = formatTime(breakSeconds);
  breakProgress.style.width = "0%";
  mover.className = "mover ex-rest";
  breakStartBtn.textContent = t(lang, "start");
}

function renderBreak() {
  const block = breakPlan[breakBlock];
  const exerciseBlocks = breakPlan.filter((b) => b.kind === "exercise");
  const doneExercises = breakPlan.slice(0, breakBlock + 1).filter((b) => b.kind === "exercise").length;
  if (block.kind === "rest") {
    exerciseLabel.textContent = t(lang, "rest");
    mover.className = "mover ex-rest";
  } else {
    exerciseLabel.textContent = t(lang, block.exercise);
    mover.className = "mover " + EXERCISE_CLASS[block.exercise];
  }
  exerciseCount.textContent = t(lang, "exerciseOf", {
    current: Math.min(doneExercises, exerciseBlocks.length),
    total: exerciseBlocks.length,
  });
  breakTimer.textContent = formatTime(breakSeconds - breakElapsed);
  breakProgress.style.width = `${(breakElapsed / breakSeconds) * 100}%`;
}

function finishBreak() {
  clearInterval(breakInterval);
  breakRunning = false;
  breakInterval = null;
  stats = applyBreak(stats, Math.round(breakSeconds / 60), todayKey());
  saveStats();
  exerciseLabel.textContent = t(lang, "breakDone");
  exerciseCount.textContent = "";
  breakTimer.textContent = formatTime(0);
  breakProgress.style.width = "100%";
  mover.className = "mover ex-jumping";
  breakStartBtn.textContent = t(lang, "start");
  renderProgress();
}

function tickBreak() {
  breakElapsed += 1;
  breakLeftInBlock -= 1;
  if (breakLeftInBlock <= 0) {
    breakBlock += 1;
    if (breakBlock >= breakPlan.length) {
      finishBreak();
      return;
    }
    breakLeftInBlock = breakPlan[breakBlock].seconds;
  }
  renderBreak();
}

function resetBreak() {
  clearInterval(breakInterval);
  breakRunning = false;
  breakInterval = null;
  breakElapsed = 0;
  breakBlock = 0;
  renderBreakIdle();
}

breakStartBtn.addEventListener("click", () => {
  if (breakRunning) {
    clearInterval(breakInterval);
    breakRunning = false;
    breakStartBtn.textContent = t(lang, "resume");
    mover.className = "mover ex-rest";
    return;
  }
  if (!breakInterval && breakElapsed === 0) {
    breakPlan = planBreak(breakSeconds);
    breakBlock = 0;
    breakLeftInBlock = breakPlan[0].seconds;
  }
  breakRunning = true;
  breakStartBtn.textContent = t(lang, "pause");
  renderBreak();
  breakInterval = setInterval(tickBreak, 1000);
});
document.getElementById("breakResetBtn").addEventListener("click", resetBreak);

// ---------- Reaction game ----------
const arena = document.getElementById("arena");
const target = document.getElementById("target");
const arenaMessage = document.getElementById("arenaMessage");
const gameScoreEl = document.getElementById("gameScore");
const gameComboEl = document.getElementById("gameCombo");
const gameTimeEl = document.getElementById("gameTime");
const gameBestEl = document.getElementById("gameBest");

let gameRunning = false;
let gameScore = 0;
let gameCombo = 0;
let gameLeft = GAME_SECONDS;
let gameInterval = null;
let targetTimeout = null;
let targetShownAt = 0;

function placeTarget() {
  const pos = targetPosition();
  target.style.left = `${pos.x}%`;
  target.style.top = `${pos.y}%`;
  target.classList.remove("hidden");
  targetShownAt = performance.now();
  clearTimeout(targetTimeout);
  targetTimeout = setTimeout(() => {
    if (!gameRunning) return;
    gameCombo = 0;
    gameComboEl.textContent = "x0";
    placeTarget();
  }, targetLifetimeMs(GAME_SECONDS - gameLeft));
}

function endGame() {
  gameRunning = false;
  clearInterval(gameInterval);
  clearTimeout(targetTimeout);
  target.classList.add("hidden");
  const isBest = gameScore > (stats.bestScore || 0);
  stats = applyGameScore(stats, gameScore);
  saveStats();
  gameBestEl.textContent = stats.bestScore;
  arenaMessage.textContent =
    t(lang, "gameOver", { score: gameScore }) + (isBest && gameScore > 0 ? ` ${t(lang, "newBest")}` : "");
  renderProgress();
}

document.getElementById("gameStartBtn").addEventListener("click", () => {
  gameRunning = true;
  gameScore = 0;
  gameCombo = 0;
  gameLeft = GAME_SECONDS;
  gameScoreEl.textContent = "0";
  gameComboEl.textContent = "x0";
  gameTimeEl.textContent = formatTime(gameLeft);
  arenaMessage.textContent = "";
  clearInterval(gameInterval);
  gameInterval = setInterval(() => {
    gameLeft -= 1;
    gameTimeEl.textContent = formatTime(gameLeft);
    if (gameLeft <= 0) endGame();
  }, 1000);
  placeTarget();
});

target.addEventListener("click", () => {
  if (!gameRunning) return;
  const reaction = performance.now() - targetShownAt;
  gameCombo += 1;
  gameScore += scoreForHit(reaction, gameCombo);
  gameScoreEl.textContent = gameScore;
  gameComboEl.textContent = `x${gameCombo}`;
  placeTarget();
});
arena.addEventListener("click", (event) => {
  if (gameRunning && event.target === arena) {
    gameCombo = 0;
    gameComboEl.textContent = "x0";
  }
});

// ---------- Progress ----------
function renderProgress() {
  const today = (stats.byDay || {})[todayKey()] || 0;
  document.getElementById("statToday").textContent = today;
  document.getElementById("statTotal").textContent = stats.totalMinutes || 0;
  document.getElementById("statBreaks").textContent = stats.breaksDone || 0;
  document.getElementById("statBest").textContent = stats.bestScore || 0;
  document.getElementById("goalLabel").textContent = t(lang, "dailyGoal", { goal: DAILY_GOAL_MINUTES });
  document.getElementById("goalProgress").style.width = `${goalProgress(today) * 100}%`;
  document.getElementById("goalMessage").textContent =
    today >= DAILY_GOAL_MINUTES ? t(lang, "goalReached") : "";
}
document.getElementById("clearDataBtn").addEventListener("click", () => {
  stats = {};
  localStorage.removeItem(STATS_KEY);
  renderProgress();
  gameBestEl.textContent = "0";
  document.getElementById("goalMessage").textContent = t(lang, "cleared");
});

// ---------- Init ----------
applyLanguage();
arenaMessage.textContent = "";
gameTimeEl.textContent = formatTime(GAME_SECONDS);
