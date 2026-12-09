#!/usr/bin/env node
// EVAL STEP: score
// Checks every recorded answer against the answer key and adds the run to the console's scorecard, along with
// everything the agent did in this run. Then it clears the answers and the trace so the next run starts fresh.
// Usage: node evals/score.js --label "baseline"
const fs = require("fs");
const path = require("path");
const { ROOT, args, readTrace, writeTrace, readScores, writeScores, print } = require("../tools/lib/common");

const a = args();
const label = a.label && a.label !== true ? String(a.label) : `run ${new Date().toLocaleTimeString()}`;
const questions = JSON.parse(fs.readFileSync(path.join(__dirname, "questions.json"), "utf8"));
// The answer key is encoded so the agent doesn't read it by accident. In a real team it would live where the agent can't reach it.
const key = JSON.parse(Buffer.from(fs.readFileSync(path.join(__dirname, "answer-key.dat"), "utf8"), "base64").toString("utf8"));
const answersFile = path.join(ROOT, "runs", "answers.json");
let answers = {};
try { answers = JSON.parse(fs.readFileSync(answersFile, "utf8")); } catch {}

const toNumber = (s) => {
  const n = parseFloat(String(s).replace(/[£$,%\s]/g, ""));
  return Number.isFinite(n) ? n : null;
};
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const runs = readScores();
const prev = runs[runs.length - 1];
const results = questions.map((q) => {
  const k = key[q.id];
  const got = answers[q.id]?.answer ?? null;
  let pass = false;
  if (got !== null) {
    if (k.type === "number") {
      const n = toNumber(got);
      pass = n !== null && Math.abs(n - k.expected) <= k.tolerance.abs + 1e-9;
    } else {
      pass = k.accept.some((x) => norm(got).includes(norm(x)));
    }
  }
  const before = prev && prev.results.find((r) => r.id === q.id);
  return {
    id: q.id, question: q.question, expected: k.display, got, pass,
    regression: !pass && !!(before && before.pass), // passed last run, fails now
    fixed: pass && !!(before && !before.pass),
    hint: pass ? null : k.hint, sql: answers[q.id]?.sql || null,
  };
});

const passed = results.filter((r) => r.pass).length;
runs.push({ label, at: new Date().toISOString(), passed, total: results.length, results, trace: readTrace() });
writeScores(runs);
writeTrace([]);
if (fs.existsSync(answersFile)) fs.renameSync(answersFile, path.join(ROOT, "runs", `answers-${label.replace(/[^a-z0-9]+/gi, "-")}.json`));

const regressions = results.filter((r) => r.regression).map((r) => r.id);
const fixed = results.filter((r) => r.fixed).map((r) => r.id);
console.log(`Scored "${label}": ${passed} of ${results.length} correct.`);
if (prev) {
  console.log(`Compared with "${prev.label}" (${prev.passed} of ${prev.total}):`);
  console.log(`  Regressions (passed before, fail now): ${regressions.length ? regressions.join(", ") : "none"}`);
  console.log(`  Fixed (failed before, pass now): ${fixed.length ? fixed.join(", ") : "none"}`);
}
for (const r of results) console.log(`  ${r.pass ? "✔" : "✘"} ${r.id} ${r.question}  → agent said: ${r.got ?? "no answer"}`);
console.log("Open the console to compare each answer with the expected one and see the queries behind it.");
