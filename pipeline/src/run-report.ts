// The run report: a plain-English record of one pipeline run, written to pipeline/reports/.
// `pipeline:review` writes it when the review sheet is made; `pipeline:merge` rewrites it
// with the owner's decisions. Pure function, so it's easy to test.

export type LeftOut = { name: string; neighbourhood: string; verdict: string; confidence: number; reason: string }

export type ReviewOutcome = {
  kept: number
  keptWithFixes: number
  rejected: number
  undecided: number
  /** Spot-check places (left out by the AI) that the owner decided to keep. */
  spotChecksKept: string[]
  spotChecksDecided: number
}

export type RunStats = {
  date: string
  model: string
  shortlisted: number
  read: number
  withPhotos: number
  notRead: { reason: string; count: number }[]
  verdicts: { pass: number; unsureHigh: number; unsureLow: number; fail: number }
  unsureCutOff: number
  toReview: number
  spotChecks: number
  tokens: number
  leftOut: LeftOut[]
  outcome?: ReviewOutcome
}

export function renderRunReport(s: RunStats): string {
  const v = s.verdicts
  const assessed = v.pass + v.unsureHigh + v.unsureLow + v.fail
  const notRead = s.notRead.map((n) => `| ${n.reason} | ${n.count} |`).join('\n')
  const leftOut = s.leftOut
    .map((p) => `| ${p.name} | ${p.neighbourhood} | ${p.verdict} | ${p.confidence.toFixed(2)} | ${p.reason.replace(/\|/g, '/')} |`)
    .join('\n')
  const o = s.outcome
  const outcome = o
    ? `| Decision | Places |
|---|---|
| Kept as the AI tagged them | ${o.kept} |
| Kept after fixing tags | ${o.keptWithFixes} |
| Rejected | ${o.rejected} |
| Not decided yet | ${o.undecided} |

**Added to the site: ${o.kept + o.keptWithFixes} AI-recommended places.**

Spot checks: ${o.spotChecksDecided} of ${s.spotChecks} decided. ${
        o.spotChecksKept.length
          ? `The owner kept ${o.spotChecksKept.join(', ')}, which the AI had left out: a sign the AI is too strict.`
          : o.spotChecksDecided < s.spotChecks
            ? 'None kept so far.'
            : 'None of the places the AI left out were worth keeping.'
      }`
    : '*Waiting for the owner to review `pipeline/reviews/review.xlsx` and run `npm run pipeline:merge`.*'

  return `# Pipeline run: ${s.date}

*Model: \`${s.model}\` (Google Gemini API, free tier, so this run cost £0). About ${Math.round(s.tokens / 1000)}k tokens.*

## 1. Found and read

${s.shortlisted} venues were shortlisted from OpenStreetMap to fill the guide's gaps (see PRODUCT.md, pipeline step 1). The pipeline then read each venue's own website, politely: it respected robots.txt and paused between requests.

- **${s.read} websites read**, ${s.withPhotos} of them with photos from the venue's own site.
- **${s.shortlisted - s.read} couldn't be read:**

| Why | Places |
|---|---|
${notRead || '| — | 0 |'}

## 2. What the AI decided

The AI checked each of the ${assessed} readable places against the entry rule (low, warm light from real candles or oil candles **and** romantic or intimate) and tagged the ones that might pass.

| Verdict | Places | What happens |
|---|---|---|
| Pass | ${v.pass} | Owner reviews |
| Unsure, confidence ${s.unsureCutOff} or above | ${v.unsureHigh} | Owner reviews |
| Unsure, below ${s.unsureCutOff} | ${v.unsureLow} | Left out (listed below) |
| Fail | ${v.fail} | Left out (listed below) |

For this first run nothing went on the site automatically: the answer-key test (\`docs/accuracy-report.md\`) showed place types weren't reliable enough yet. **${s.toReview} places went to the review spreadsheet**, plus ${s.spotChecks} random spot checks from the left-out places, to catch the AI being too strict.

## 3. The owner's review

${outcome}

## 4. Left out

| Place | Area | AI verdict | Confidence | Why |
|---|---|---|---|---|
${leftOut || '| — | — | — | — | — |'}
`
}
