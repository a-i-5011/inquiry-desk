/**
 * GraphQL のスキーマ（SDL）と enum の表示名から、データ構造の文書（Markdown）を作る。
 * ファイルの読み書きはしない（scripts/data-model/generate.ts が行う）。
 *
 * - 型・項目・引数・enum の値に説明（"""）が無いと失敗する
 * - enum の値と表示名（shared/utils/options.ts）が食い違うと失敗する
 * - 並びはスキーマに書いた順。同じ入力からは毎回同じ文字列を返す
 */
import { buildASTSchema, Kind, parse, print } from 'graphql'
import type {
  DocumentNode,
  EnumTypeDefinitionNode,
  FieldDefinitionNode,
  InputObjectTypeDefinitionNode,
  InputValueDefinitionNode,
  ObjectTypeDefinitionNode,
  TypeNode,
} from 'graphql'

/** enum の名前 → （値 → 表示名） */
export type EnumLabels = Record<string, Readonly<Record<string, string>>>

export class DataModelError extends Error {
  readonly problems: string[]

  constructor(problems: string[]) {
    super(`データ構造の文書を作れません:\n${problems.map(p => `- ${p}`).join('\n')}`)
    this.name = 'DataModelError'
    this.problems = problems
  }
}

export interface RenderOptions {
  /** 文書に書くスキーマのパス（案内の文に使う） */
  schemaPath: string
  /** 文書に書く表示名のファイルのパス（案内の文に使う） */
  labelsPath: string
}

const ROOT_TYPES = new Set(['Query', 'Mutation', 'Subscription'])

interface SchemaParts {
  objects: ObjectTypeDefinitionNode[]
  inputs: InputObjectTypeDefinitionNode[]
  enums: EnumTypeDefinitionNode[]
}

function collectParts(document: DocumentNode): SchemaParts {
  const parts: SchemaParts = { objects: [], inputs: [], enums: [] }
  for (const definition of document.definitions) {
    if (definition.kind === Kind.OBJECT_TYPE_DEFINITION) parts.objects.push(definition)
    else if (definition.kind === Kind.INPUT_OBJECT_TYPE_DEFINITION) parts.inputs.push(definition)
    else if (definition.kind === Kind.ENUM_TYPE_DEFINITION) parts.enums.push(definition)
  }
  return parts
}

function descriptionOf(node: { description?: { value: string } | undefined }): string {
  return node.description?.value.trim() ?? ''
}

function findMissingDescriptions(parts: SchemaParts): string[] {
  const missing: string[] = []
  const check = (node: { description?: { value: string } | undefined }, path: string) => {
    if (descriptionOf(node) === '') missing.push(`説明がありません: ${path}`)
  }
  const checkArguments = (owner: string, field: FieldDefinitionNode) => {
    for (const argument of field.arguments ?? []) check(argument, `${owner}.${field.name.value}(${argument.name.value})`)
  }
  for (const type of parts.objects) {
    check(type, type.name.value)
    for (const field of type.fields ?? []) {
      check(field, `${type.name.value}.${field.name.value}`)
      checkArguments(type.name.value, field)
    }
  }
  for (const type of parts.inputs) {
    check(type, type.name.value)
    for (const field of type.fields ?? []) check(field, `${type.name.value}.${field.name.value}`)
  }
  for (const type of parts.enums) {
    check(type, type.name.value)
    for (const value of type.values ?? []) check(value, `${type.name.value}.${value.name.value}`)
  }
  return missing
}

function findLabelMismatches(parts: SchemaParts, labels: EnumLabels): string[] {
  const problems: string[] = []
  const enumNames = new Set(parts.enums.map(type => type.name.value))
  for (const type of parts.enums) {
    const name = type.name.value
    const labelMap = labels[name]
    if (!labelMap) {
      problems.push(`表示名がありません: enum ${name}（scripts/data-model/generate.ts の対応表に足す）`)
      continue
    }
    const values = (type.values ?? []).map(value => value.name.value)
    for (const value of values) {
      if (!(value in labelMap)) problems.push(`表示名がありません: ${name}.${value}`)
    }
    for (const value of Object.keys(labelMap)) {
      if (!values.includes(value)) problems.push(`スキーマに無い値に表示名があります: ${name}.${value}`)
    }
  }
  for (const name of Object.keys(labels)) {
    if (!enumNames.has(name)) problems.push(`スキーマに無い enum に表示名があります: ${name}`)
  }
  return problems
}

function namedTypeOf(type: TypeNode): string {
  return type.kind === Kind.NAMED_TYPE ? type.name.value : namedTypeOf(type.type)
}

function isList(type: TypeNode): boolean {
  if (type.kind === Kind.NON_NULL_TYPE) return isList(type.type)
  return type.kind === Kind.LIST_TYPE
}

function hasIdField(type: ObjectTypeDefinitionNode): boolean {
  return (type.fields ?? []).some(field => field.name.value === 'id' && namedTypeOf(field.type) === 'ID')
}

/** ER 図に出す型: id を持つオブジェクトの型と、そこから項目でたどれるオブジェクトの型（スキーマに書いた順） */
function findEntities(objects: ObjectTypeDefinitionNode[]): ObjectTypeDefinitionNode[] {
  const byName = new Map(objects.map(type => [type.name.value, type]))
  const included = new Set<string>()
  const visit = (type: ObjectTypeDefinitionNode) => {
    if (included.has(type.name.value)) return
    included.add(type.name.value)
    for (const field of type.fields ?? []) {
      const target = byName.get(namedTypeOf(field.type))
      if (target) visit(target)
    }
  }
  for (const type of objects) {
    if (!ROOT_TYPES.has(type.name.value) && hasIdField(type)) visit(type)
  }
  return objects.filter(type => included.has(type.name.value))
}

/** Markdown の表のセルに入れる文字列 */
function cell(text: string): string {
  return text.replace(/\r?\n/g, ' ').replace(/\|/g, '\\|')
}

function code(text: string): string {
  return `\`${text}\``
}

/** 親の項目から、Mermaid の erDiagram の関連の記号を決める */
function relationship(field: FieldDefinitionNode, target: ObjectTypeDefinitionNode): string {
  if (isList(field.type)) return '||--o{'
  const isNullable = field.type.kind !== Kind.NON_NULL_TYPE
  const right = isNullable ? 'o|' : '||'
  const left = hasIdField(target) ? '}o' : '||'
  return `${left}--${right}`
}

function renderErDiagram(entities: ObjectTypeDefinitionNode[]): string[] {
  const entityNames = new Set(entities.map(type => type.name.value))
  const byName = new Map(entities.map(type => [type.name.value, type]))
  const lines = ['```mermaid', 'erDiagram']
  for (const type of entities) {
    lines.push(`  ${type.name.value} {`)
    for (const field of type.fields ?? []) {
      const typeName = namedTypeOf(field.type)
      if (entityNames.has(typeName)) continue
      const key = field.name.value === 'id' && typeName === 'ID' ? ' PK' : ''
      lines.push(`    ${typeName} ${field.name.value}${key}`)
    }
    lines.push('  }')
  }
  for (const type of entities) {
    for (const field of type.fields ?? []) {
      const target = byName.get(namedTypeOf(field.type))
      if (!target) continue
      lines.push(`  ${type.name.value} ${relationship(field, target)} ${target.name.value} : "${field.name.value}"`)
    }
  }
  lines.push('```')
  return lines
}

function renderFieldTable(fields: readonly (FieldDefinitionNode | InputValueDefinitionNode)[]): string[] {
  const lines = ['| 項目 | 型 | 説明 |', '|---|---|---|']
  for (const field of fields) {
    lines.push(`| ${code(field.name.value)} | ${code(print(field.type))} | ${cell(descriptionOf(field))} |`)
  }
  return lines
}

function renderTypeSection(type: ObjectTypeDefinitionNode | InputObjectTypeDefinitionNode): string[] {
  return [`#### ${type.name.value}`, '', cell(descriptionOf(type)), '', ...renderFieldTable(type.fields ?? []), '']
}

function renderOperation(rootName: string, field: FieldDefinitionNode): string[] {
  const lines = [
    `### ${rootName}.${field.name.value}`,
    '',
    cell(descriptionOf(field)),
    '',
    `返す型: ${code(print(field.type))}`,
    '',
  ]
  const args = field.arguments ?? []
  if (args.length === 0) return lines
  lines.push('| 引数 | 型 | 既定値 | 説明 |', '|---|---|---|---|')
  for (const argument of args) {
    const defaultValue = argument.defaultValue ? code(print(argument.defaultValue)) : '—'
    lines.push(`| ${code(argument.name.value)} | ${code(print(argument.type))} | ${defaultValue} | ${cell(descriptionOf(argument))} |`)
  }
  lines.push('')
  return lines
}

function renderEnumSection(type: EnumTypeDefinitionNode, labels: EnumLabels): string[] {
  const labelMap = labels[type.name.value] ?? {}
  const lines = [`### ${type.name.value}`, '', cell(descriptionOf(type)), '', '| 値 | 表示名 | 説明 |', '|---|---|---|']
  for (const value of type.values ?? []) {
    lines.push(`| ${code(value.name.value)} | ${cell(labelMap[value.name.value] ?? '')} | ${cell(descriptionOf(value))} |`)
  }
  lines.push('')
  return lines
}

export function renderDataModel(sdl: string, labels: EnumLabels, options: RenderOptions): string {
  const document = parse(sdl)
  // 型の参照の誤りなど、スキーマとして正しくないものはここで落とす
  buildASTSchema(document)

  const parts = collectParts(document)
  const problems = [...findMissingDescriptions(parts), ...findLabelMismatches(parts, labels)]
  if (problems.length > 0) throw new DataModelError(problems)

  const entities = findEntities(parts.objects)
  const entityNames = new Set(entities.map(type => type.name.value))
  const resultTypes = parts.objects.filter(type => !ROOT_TYPES.has(type.name.value) && !entityNames.has(type.name.value))
  const roots = parts.objects.filter(type => ROOT_TYPES.has(type.name.value))

  const lines: string[] = [
    '# データ構造',
    '',
    `> このファイルは \`pnpm docs:schema\` で生成したもの。手で編集しない。直すときは、\`${options.schemaPath}\` の説明か \`${options.labelsPath}\` の表示名を変えて、\`pnpm docs:schema\` を走らせる。CI で、このファイルが最新かを確かめている。`,
    '',
    `API（GraphQL）が扱うデータの形。正は \`${options.schemaPath}\`。`,
    '',
    '## 1. ER 図',
    '',
    'ID を持つ型と、そこから項目でたどれる型を描く。一覧や更新の結果を入れる型は「2. 型ごとの項目」にだけ書く。',
    '',
    '- 属性はスカラーと enum の項目だけ。ほかの型を指す項目は関連の線で描く（線の名前が項目名）',
    '- 関連の記号は、左の型の項目から決めている。リストの項目は `||--o{`（0件以上）。ID を持つ型への項目は、多くの親から指されるので左を `}o` にする。ID を持たない型は親に埋め込まれているので左を `||` にする。右は null を許すなら `o|`、許さないなら `||`',
    '',
    ...renderErDiagram(entities),
    '',
    '## 2. 型ごとの項目',
    '',
    '型の表記はスキーマのまま。`!` は null にならない、`[ ]` はリスト。',
    '',
    '### データの型',
    '',
    ...entities.flatMap(renderTypeSection),
    '### 一覧と結果の型',
    '',
    ...resultTypes.flatMap(renderTypeSection),
    '### 入力の型',
    '',
    ...parts.inputs.flatMap(renderTypeSection),
    '## 3. 操作',
    '',
    ...roots.flatMap(root => (root.fields ?? []).flatMap(field => renderOperation(root.name.value, field))),
    '## 4. enum の値と表示名',
    '',
    `表示名は画面に出す言葉で、\`${options.labelsPath}\` から読んでいる。一覧の URL のクエリに出る値（対応状況・種別・並び替え）は、小文字にして使う（\`IN_PROGRESS\` → \`in_progress\`）。`,
    '',
    ...parts.enums.flatMap(type => renderEnumSection(type, labels)),
  ]

  return `${lines.join('\n').trimEnd()}\n`
}
