#!/usr/bin/env node
// EVAL STEP: record_answer
// Records the agent's answer to one eval question so score.js can check it later.
// Usage: node evals/record-answer.js --id q1 --answer "1234" [--sql-file runs/q1.sql]
const fs = require("fs");
const path = require("path");
const { ROOT, args, logEvent, print } = require("../tools/lib/common");

const a = args();
const questions = JSON.parse(fs.readFileSync(path.join(__dirname, "questions.json"), "utf8"));
const q = questions.find((x) => x.id === a.id);
if (!q || a.answer === undefined || a.answer === true) {
  print({ ok: false, error: "Pass --id (q1 to q6) and --answer." });
  process.exit(1);
}
const file = path.join(ROOT, "runs", "answers.json");
let answers = {};
try { answers = JSON.parse(fs.readFileSync(file, "utf8")); } catch {}
let sql = null;
if (a["sql-file"]) { try { sql = fs.readFileSync(path.resolve(ROOT, a["sql-file"]), "utf8"); } catch {} }
answers[a.id] = { answer: String(a.answer), sql };
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, JSON.stringify(answers, null, 2));
logEvent({ type: "eval_answer", tool: "record_answer", ok: true, args: { question: a.id, answer: String(a.answer) } });
print({ ok: true, recorded: a.id, answered: Object.keys(answers).length, of: questions.length });
