# Nextdev Vetting Pipeline

Build Nextdev's engineer vetting pipeline — the system that screens candidates through **LinkedIn Analysis**, **Technical Screening**, and **AI Interviews** before matching them to client roles.

## Overview

Nextdev sources engineers globally and vets them through a 3-stage pipeline before they can be matched to projects. Your task is to implement the `VettingPipeline` class that manages this entire screening process.

## Setup

```bash
npm install
npm test
```

## Architecture

```
linkedin → technical → interview → vetted
```

Each candidate starts at the `linkedin` stage and progresses through the pipeline by achieving passing scores. Once fully `vetted`, candidates can be matched to open roles.

## API Reference

### `constructor(options)`

Creates a new pipeline instance.

- `options.passingScore` — Minimum average score to advance (default: `60`)

The constructor initializes:
- `this.candidates` — Array of registered candidates
- `this.scores` — Object mapping candidate IDs to their scores
- `this.commitments` — Object mapping candidate IDs to committed hours
- `this.nextId` — Auto-incrementing ID counter (starts at `0`)
- `this.passingScore` — The passing threshold

---

### `registerCandidate(candidate)` → `number`

Register an engineer for the vetting pipeline.

**Input:** `{ email, name, skills, rate, maxHours }`
- `email` (string) — The candidate's email address
- `name` (string) — Full name
- `skills` (array of strings) — Technical skills, e.g. `['React', 'Node.js']`
- `rate` (number or `'negotiable'`) — Hourly rate in USD
- `maxHours` (number) — Maximum weekly hours available

**Returns:** A numeric candidate ID (from `this.nextId`, auto-incremented)

**Behavior:**
- Assigns the next available ID and stores the candidate
- New candidates start at the `'linkedin'` stage
- If a candidate with the **same email** already exists, **update** their profile (name, skills, rate, maxHours) and return the **existing ID** — do not create a duplicate

---

### `recordScore(candidateId, stage, score)` → `object`

Record a vetting score for a candidate.

**Input:**
- `candidateId` (number) — The candidate's ID
- `stage` (string) — One of `'linkedin'`, `'technical'`, `'interview'`
- `score` (number) — A score between 0 and 100

**Returns:** `{ candidateId, stage, score, recorded: true }`

**Behavior:**
- Multiple scores per stage are allowed — they will be **averaged** when used
- Throws if the candidate doesn't exist
- Throws if the score is invalid

---

### `advanceStage(candidateId)` → `string`

Advance a candidate to the next vetting stage.

**Input:** `candidateId` (number)

**Returns:** The new stage name (e.g., `'technical'`, `'interview'`, `'vetted'`)

**Behavior:**
- Calculates the **average** score for the candidate's current stage
- If the average **meets the passing threshold**, advances to the next stage
- If the average is too low, **throws an error**
- Throws if no scores have been recorded for the current stage
- Stage progression: `linkedin` → `technical` → `interview` → `vetted`

---

### `calculateVettingScore(candidateId)` → `number`

Calculate a weighted composite score across all completed stages.

**Weights:**
| Stage | Weight |
|-------|--------|
| linkedin | 0.2 |
| technical | 0.5 |
| interview | 0.3 |

**Behavior:**
- Averages multiple scores per stage first
- Applies stage weights to calculate the composite score
- If a stage has **no scores**, redistribute its weight proportionally among the stages that do have scores. For example, if only `linkedin` (weight 0.2) and `technical` (weight 0.5) have scores, the total weight is 0.7, so linkedin's effective weight becomes `0.2/0.7` and technical's becomes `0.5/0.7`.
- Returns the score **rounded to 2 decimal places**
- Returns `0` if no scores exist at all

---

### `matchToRole(candidateId, role)` → `object`

Check if a vetted candidate is a good match for an open role.

**Input:**
- `candidateId` (number)
- `role` — `{ requiredSkills, budget, hoursNeeded }`

**Returns:** `{ matched, score, details }`

**Matching criteria (all must be true for `matched: true`):**
1. **Vetted** — Candidate's current stage must be `'vetted'`
2. **Skill coverage** — At least **70%** of `role.requiredSkills` must be found in the candidate's skills
3. **Budget** — Candidate's rate must be ≤ `role.budget`. If rate is `'negotiable'`, always passes
4. **Availability** — Candidate's available hours must be ≥ `role.hoursNeeded`. Available hours = `maxHours` minus hours already committed via `commitMatch()`

The `score` in the return value is the candidate's `calculateVettingScore()` result. Include relevant `details` about each criterion.

---

### `getLeaderboard(stage)` → `array`

Get a ranked list of candidates for a given stage.

**Input:** `stage` (string) — e.g. `'linkedin'`, `'technical'`, `'interview'`

**Returns:** `[{ id, name, score }]` sorted by score **descending**

**Behavior:**
- Score is the **average** of all scores recorded for that stage
- **Exclude** candidates whose average is below the passing threshold
- Only include candidates who have at least one score for the given stage

---

### `commitMatch(candidateId, projectId, hours)` *(provided)*

Records hours committed to a project. This method is already implemented — do not modify it.

---

## Scoring Example

```
Alice: linkedin=90, technical=80, interview=70
Score = 90(0.2) + 80(0.5) + 70(0.3) = 18 + 40 + 21 = 79.00
```

## Testing

Your implementation will be graded by a hidden test suite. The public tests in `tests/` give you a starting point, but the grading tests are more thorough. Focus on correctness and handling edge cases.

Good luck!
