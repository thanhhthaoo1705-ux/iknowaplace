// Where the AI's answers are saved, one file per place and run. Kept apart from qualify.ts so
// the review, report and taste scripts can read answers without loading the qualify stage.
import { resolve } from 'node:path'
import type { Assessment } from './assess.ts'
import { CACHE_DIR } from './config.ts'

export type SavedAssessment = {
  key: string
  name: string
  model: string
  assessedOn: string
  photos: number
  assessment: Assessment
  tokens?: number
}

/** Each run keeps its answers in its own folder, e.g. pipeline/cache/assessments/key-text/. */
export const assessmentDir = (run: string) => resolve(CACHE_DIR, 'assessments', run)
export const assessmentFile = (run: string, key: string) =>
  resolve(assessmentDir(run), `${key.replace(/[^a-z0-9-]/gi, '_')}.json`)
