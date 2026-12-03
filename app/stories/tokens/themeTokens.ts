/**
 * main.css の `@theme` からトークンの名前と値を読む（トークンの見本のストーリー用）。
 * 値をストーリーに書き写さず、main.css を正として読むため。
 * Tailwind v4 は使われていない CSS 変数を出力しないので、getComputedStyle ではなく CSS の文字列から読む。
 */

export interface ThemeToken {
  /** `--color-primary` など */
  name: string
  value: string
}

/** `@theme { ... }` の中身から、`--名前: 値;` を順に取り出す。`initial` で消している行は除く */
export function parseThemeTokens(css: string): ThemeToken[] {
  const block = /@theme\s*\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? ''
  const withoutComments = block.replace(/\/\*[\s\S]*?\*\//g, '')
  const tokens: ThemeToken[] = []
  for (const match of withoutComments.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    const [, name, value] = match
    if (!name || !value || name.endsWith('-*') || value.trim() === 'initial') continue
    tokens.push({ name, value: value.trim() })
  }
  return tokens
}

/** 接頭辞（`--color-` など）で絞る */
export function tokensOf(tokens: readonly ThemeToken[], prefix: string): ThemeToken[] {
  return tokens.filter(token => token.name.startsWith(prefix))
}
