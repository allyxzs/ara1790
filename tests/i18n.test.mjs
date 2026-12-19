import { test } from "node:test";
import assert from "node:assert/strict";
import { STRINGS, LANGUAGES, t, isSupportedLanguage } from "../i18n.js";

test("all three languages exist: en, pt-BR, es", () => {
  assert.deepEqual(LANGUAGES, ["en", "pt-BR", "es"]);
  for (const lang of LANGUAGES) assert.ok(STRINGS[lang], `missing ${lang}`);
});

test("every key exists and is non-empty in all three languages", () => {
  const keys = Object.keys(STRINGS.en);
  assert.ok(keys.length >= 35);
  for (const lang of LANGUAGES) {
    assert.deepEqual(Object.keys(STRINGS[lang]).sort(), [...keys].sort(), `key mismatch in ${lang}`);
    for (const key of keys) {
      assert.equal(typeof STRINGS[lang][key], "string");
      assert.ok(STRINGS[lang][key].trim().length > 0, `${lang}.${key} is empty`);
      // Mobile overflow guard: UI strings stay reasonably short.
      assert.ok(STRINGS[lang][key].length <= 180, `${lang}.${key} is too long for mobile`);
    }
  }
});

test("placeholders match across languages", () => {
  const placeholders = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  for (const key of Object.keys(STRINGS.en)) {
    const expected = placeholders(STRINGS.en[key]);
    for (const lang of LANGUAGES) {
      assert.deepEqual(placeholders(STRINGS[lang][key]), expected, `${lang}.${key}`);
    }
  }
});

test("t translates, interpolates and falls back to English", () => {
  assert.equal(t("pt-BR", "start"), "Começar");
  assert.equal(t("es", "start"), "Empezar");
  assert.equal(t("en", "exerciseOf", { current: 2, total: 5 }), "Exercise 2 of 5");
  assert.equal(t("xx", "start"), STRINGS.en.start);
  assert.equal(isSupportedLanguage("pt-BR"), true);
  assert.equal(isSupportedLanguage("fr"), false);
});
