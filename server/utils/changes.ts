import type { ChangedField, FieldChangeRecord } from './records'

export type TrackedState = Record<ChangedField, string | null>

const TRACKED_FIELDS: readonly ChangedField[] = ['status', 'priority', 'assigneeId', 'nextActionDate']

/** 対応の前後で変わった項目を並べる */
export function diffTrackedState(before: TrackedState, after: TrackedState): FieldChangeRecord[] {
  return TRACKED_FIELDS
    .filter(field => before[field] !== after[field])
    .map(field => ({ field, before: before[field], after: after[field] }))
}
