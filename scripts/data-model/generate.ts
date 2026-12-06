/**
 * `pnpm docs:schema` の入口。server/graphql/schema.graphql と shared/utils/options.ts の表示名から
 * docs/data-model.md を生成する。Node の TypeScript の型の除去で直接走らせる（ビルドの手順は無い）。
 */
import { readFileSync, writeFileSync } from 'node:fs'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import {
  CHANNEL_LABELS,
  INQUIRY_CATEGORY_LABELS,
  INQUIRY_SORT_LABELS,
  INQUIRY_STATUS_LABELS,
  PRIORITY_LABELS,
} from '../../shared/utils/options.ts'
import type { EnumLabels } from './render.ts'
import { DataModelError, renderDataModel } from './render.ts'

const SCHEMA_PATH = 'server/graphql/schema.graphql'
const LABELS_PATH = 'shared/utils/options.ts'
const OUTPUT_PATH = 'docs/data-model.md'

/** スキーマの enum の名前と、options.ts の表示名の対応。enum を足したらここにも足す */
const ENUM_LABELS: EnumLabels = {
  InquiryStatus: INQUIRY_STATUS_LABELS,
  InquiryCategory: INQUIRY_CATEGORY_LABELS,
  Priority: PRIORITY_LABELS,
  Channel: CHANNEL_LABELS,
  InquirySort: INQUIRY_SORT_LABELS,
}

const fromRoot = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url))

try {
  const sdl = readFileSync(fromRoot(SCHEMA_PATH), 'utf8')
  const markdown = renderDataModel(sdl, ENUM_LABELS, { schemaPath: SCHEMA_PATH, labelsPath: LABELS_PATH })
  writeFileSync(fromRoot(OUTPUT_PATH), markdown)
  console.log(`${OUTPUT_PATH} を書き出しました`)
}
catch (error) {
  if (error instanceof DataModelError) {
    console.error(error.message)
    process.exitCode = 1
  }
  else {
    throw error
  }
}
