// Builds the app's word-practice lessons and Game II word pools from the
// MyanmarWords research data in `myanmar-word/json-files`.
//
// Usage: node scripts/generate-myanmar-word-data.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = join(root, "myanmar-word", "json-files");
const outputDir = join(root, "src", "data");

const CATEGORIES = [
  { key: "nouns", file: "nouns.json", label: "နာမ်", english: "Nouns", limit: 400 },
  { key: "verbs", file: "verbs.json", label: "ကြိယာ", english: "Verbs", limit: 320 },
  { key: "adverbs", file: "adverbs.json", label: "ကြိယာဝိသေသန", english: "Adverbs", limit: 200 },
  { key: "adjectives", file: "adjectives.json", label: "နာမဝိသေသန", english: "Adjectives", limit: 200 },
  { key: "pronouns", file: "pronouns.json", label: "နာမ်စား", english: "Pronouns", limit: 114 },
  { key: "conjunctions", file: "conjunctions.json", label: "သမ္ဗန္ဓ", english: "Conjunctions", limit: 151 },
  { key: "particles", file: "particles.json", label: "ပစ္စည်း", english: "Particles", limit: 115 },
  { key: "postpositions", file: "postpositions.json", label: "ဝိဘတ်", english: "Postpositions", limit: 85 },
];

const MYANMAR_WORD = /^[\u1000-\u109F\uA9E0-\uA9FF\uAA60-\uAA7F]+$/u;
const WORDS_PER_LINE = 4;
const LINES_PER_LESSON = 4;

function readWords(file) {
  const raw = readFileSync(join(sourceDir, file), "utf8");
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error(`${file} is not an array`);
  return parsed;
}

function normalize(words) {
  return Array.from(
    new Set(
      words
        .map((word) => String(word).trim())
        .filter((word) => word.length >= 2 && word.length <= 24 && MYANMAR_WORD.test(word)),
    ),
  );
}

// Pick evenly spaced entries so the result keeps the short-to-long ordering
// while sampling the whole dictionary instead of only the shortest words.
function sample(words, limit) {
  if (words.length <= limit) return words;
  const step = words.length / limit;
  const picked = [];
  for (let i = 0; i < limit; i++) picked.push(words[Math.floor(i * step)]);
  return Array.from(new Set(picked));
}

function byLengthThenText(a, b) {
  return a.length - b.length || a.localeCompare(b, "my");
}

function chunk(values, size) {
  const out = [];
  for (let i = 0; i < values.length; i += size) out.push(values.slice(i, i + size));
  return out;
}

const rawByKey = {};
for (const category of CATEGORIES) {
  rawByKey[category.key] = normalize(readWords(category.file));
}

const practice = {};
for (const category of CATEGORIES) {
  const words = sample([...rawByKey[category.key]].sort(byLengthThenText), category.limit);
  const lines = chunk(words, WORDS_PER_LINE).map((line) => line.join(" "));
  const lessons = chunk(lines, LINES_PER_LESSON).map((texts, index) => ({
    id: index + 1,
    texts,
    repeats: 0,
    allowMistakes: 80,
    randomize: false,
    hideKeyboard: false,
    message: "",
  }));
  practice[category.key] = lessons;
}

function inLengthRange(words, min, max) {
  return words.filter((word) => word.length >= min && word.length <= max);
}

const shortWordPool = [
  ...rawByKey.pronouns,
  ...rawByKey.particles,
  ...rawByKey.conjunctions,
  ...rawByKey.postpositions,
];

const game = {
  short: sample([...new Set(inLengthRange(shortWordPool, 2, 7))].sort(byLengthThenText), 240),
  descriptions: sample(
    [...new Set([...inLengthRange(rawByKey.adjectives, 3, 9), ...inLengthRange(rawByKey.adverbs, 3, 9)])].sort(
      byLengthThenText,
    ),
    260,
  ),
  actions: sample([...inLengthRange(rawByKey.verbs, 3, 10)].sort(byLengthThenText), 300),
  nouns: sample([...inLengthRange(rawByKey.nouns, 4, 14)].sort(byLengthThenText), 300),
};

const meta = {
  source: "MyanmarWords research data (myanmar-word/json-files)",
  categories: Object.fromEntries(
    CATEGORIES.map((category) => [
      category.key,
      {
        label: category.label,
        english: category.english,
        words: practice[category.key].reduce((total, lesson) => total + lesson.texts.join(" ").split(" ").length, 0),
      },
    ]),
  ),
  game: Object.fromEntries(Object.entries(game).map(([key, words]) => [key, words.length])),
};

writeFileSync(join(outputDir, "myanmarWords.json"), JSON.stringify(practice), "utf8");
writeFileSync(join(outputDir, "myanmarWordGame.json"), JSON.stringify(game), "utf8");
writeFileSync(join(outputDir, "myanmarWordsMeta.json"), JSON.stringify(meta, null, 2) + "\n", "utf8");

console.log("Generated word practice + game data:");
console.log(JSON.stringify(meta.game));
for (const category of CATEGORIES) {
  console.log(`${category.key}: ${practice[category.key].length} lessons, ${meta.categories[category.key].words} words`);
}
