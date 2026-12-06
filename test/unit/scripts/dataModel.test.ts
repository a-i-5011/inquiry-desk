import { describe, expect, it } from 'vitest'
import { DataModelError, renderDataModel } from '../../../scripts/data-model/render'
import type { EnumLabels } from '../../../scripts/data-model/render'

const OPTIONS = { schemaPath: 'schema.graphql', labelsPath: 'options.ts' }

/** 説明がすべて揃った小さなスキーマ。Parent が Child（リスト）・Owner（ID あり）・Detail（ID なし）を指す */
const SDL = `
"""色"""
enum Color {
  """赤い"""
  RED
  """青い"""
  BLUE
}

"""持ち主"""
type Owner {
  """ID"""
  id: ID!
}

"""埋め込みの詳細"""
type Detail {
  """メモ"""
  note: String
}

"""子"""
type Child {
  """ID"""
  id: ID!
}

"""親"""
type Parent {
  """ID"""
  id: ID!
  """色"""
  color: Color!
  """子の一覧"""
  children: [Child!]!
  """持ち主"""
  owner: Owner
  """必ずある持ち主"""
  mainOwner: Owner!
  """詳細"""
  detail: Detail!
  """無くてもよい詳細"""
  extra: Detail
}

"""一覧の結果"""
type ParentPage {
  """項目"""
  items: [Parent!]!
}

"""絞り込み"""
input ParentFilter {
  """色"""
  color: Color
}

"""読み取り"""
type Query {
  """親の一覧"""
  parents(
    """絞り込み"""
    filter: ParentFilter
    """件数"""
    limit: Int = 20
  ): ParentPage!
}
`

const LABELS: EnumLabels = { Color: { RED: '赤', BLUE: '青' } }

function problemsOf(sdl: string, labels: EnumLabels): string[] {
  try {
    renderDataModel(sdl, labels, OPTIONS)
  }
  catch (error) {
    if (error instanceof DataModelError) return error.problems
    throw error
  }
  return []
}

describe('renderDataModel', () => {
  it('説明と表示名が揃っていれば、ER 図・項目の表・操作・enum の表を返す', () => {
    const markdown = renderDataModel(SDL, LABELS, OPTIONS)
    expect(markdown).toContain('手で編集しない')
    expect(markdown).toContain('```mermaid\nerDiagram')
    expect(markdown).toContain('| `children` | `[Child!]!` | 子の一覧 |')
    expect(markdown).toContain('| `limit` | `Int` | `20` | 件数 |')
    expect(markdown).toContain('| `RED` | 赤 | 赤い |')
    expect(markdown.endsWith('\n')).toBe(true)
    expect(markdown.endsWith('\n\n')).toBe(false)
  })

  it('同じ入力からは同じ文字列を返す', () => {
    expect(renderDataModel(SDL, LABELS, OPTIONS)).toBe(renderDataModel(SDL, LABELS, OPTIONS))
  })

  it('ER 図の関連の記号を、項目の形と相手の型から決める', () => {
    const markdown = renderDataModel(SDL, LABELS, OPTIONS)
    expect(markdown).toContain('Parent ||--o{ Child : "children"')
    expect(markdown).toContain('Parent }o--o| Owner : "owner"')
    expect(markdown).toContain('Parent }o--|| Owner : "mainOwner"')
    expect(markdown).toContain('Parent ||--|| Detail : "detail"')
    expect(markdown).toContain('Parent ||--o| Detail : "extra"')
  })

  it('ER 図には ID を持つ型とそこからたどれる型だけを描き、結果の型と操作は描かない', () => {
    const markdown = renderDataModel(SDL, LABELS, OPTIONS)
    const diagram = markdown.slice(markdown.indexOf('```mermaid'), markdown.indexOf('```', markdown.indexOf('```mermaid') + 3))
    expect(diagram).toContain('Detail {')
    expect(diagram).toContain('ID id PK')
    expect(diagram).toContain('Color color')
    expect(diagram).not.toContain('ParentPage')
    expect(diagram).not.toContain('Query')
  })

  it('説明の無い型・項目・引数・enum の値を、すべて挙げて失敗する', () => {
    const sdl = SDL
      .replace('"""赤い"""\n', '')
      .replace('"""埋め込みの詳細"""\n', '')
      .replace('"""メモ"""\n', '')
      .replace('"""件数"""\n', '')
    expect(problemsOf(sdl, LABELS)).toEqual([
      '説明がありません: Detail',
      '説明がありません: Detail.note',
      '説明がありません: Query.parents(limit)',
      '説明がありません: Color.RED',
    ])
  })

  it('enum の値と表示名が食い違うと失敗する', () => {
    expect(problemsOf(SDL, { Color: { RED: '赤', GREEN: '緑' }, Size: { S: '小' } })).toEqual([
      '表示名がありません: Color.BLUE',
      'スキーマに無い値に表示名があります: Color.GREEN',
      'スキーマに無い enum に表示名があります: Size',
    ])
    expect(problemsOf(SDL, {})).toEqual([
      '表示名がありません: enum Color（scripts/data-model/generate.ts の対応表に足す）',
    ])
  })

  it('スキーマとして正しくないもの（無い型への参照）は、GraphQL のエラーで失敗する', () => {
    expect(() => renderDataModel(`${SDL}\n"""x"""\ntype X {\n  """y"""\n  y: Missing\n}\n`, LABELS, OPTIONS)).toThrow(/Missing/)
  })
})
