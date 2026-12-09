# Flight analysis agent: Thanksgiving 2025 eval

A data analyst agent that answers questions about Thanksgiving 2025 flights (Nov 26 to 30), plus an eval that checks its answers.

## Layout
- `.claude/skills/flight-analysis/SKILL.md`: the playbook and metric definitions the agent follows
- `data/flights.db`: SQLite database (`flights`, `airlines`, `airports`)
- `evals/questions.json`: the 6 eval questions
- `evals/record-answer.js`: records one answer (`--id q1 --answer "..." --sql-file runs/q1.sql`)
- `evals/score.js`: scores the recorded answers (`--label "name"`)
- `tools/lib/common.js`: shared helpers
- `tools/run-sql.js`: runs a `.sql` file read-only against the database
- `console/`: the Analyst Agent Console (open `console/index.html` in a browser). Also needs `style.css`, `guide-data.js` and `us-map.js` (not included) to render fully
- `runs/`: SQL for each question, recorded answers per run, and `SKILL.original.md` (the playbook before the fix)

## Requirements
Node.js 22.13 or newer (uses the built-in `node:sqlite`).

## Running the eval
```
node evals/record-answer.js --id q1 --answer "20700" --sql-file runs/q1.sql
# ...repeat for q2 to q6
node evals/score.js --label "my-run"
```
`score.js` needs `evals/answer-key.dat`, which is **not included** in this package so the expected answers stay private. Put your copy of the key in `evals/` to score.

## Status
| Run | Score |
|---|---|
| baseline | 2 of 6 |
| after-playbook-fix | 5 of 6 |
| after-playbook-fix-2 | **6 of 6** |

## What changed in the playbook
- Removed the rule that dropped rows with a blank `arr_delay`. Those rows are the cancelled and diverted flights, so dropping them erased every cancellation.
- On-time rate now divides by all scheduled flights, so cancelled and diverted flights count as not on time.
- The worst airline for cancellations is ranked by cancellation rate, not raw count.
- Busiest airport counts every scheduled departure, including cancelled ones.
- Average arrival delay counts early arrivals as 0 minutes late, so early flights don't cancel out late ones (this fixed q4: 14.91 became 23.12). Route ranking uses the same definition.

See `runs/SKILL.original.md` for the previous version.
