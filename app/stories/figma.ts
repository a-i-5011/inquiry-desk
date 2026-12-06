/**
 * Storybook の designs アドオンに渡す Figma のフレーム。
 * フレームの URL とノード ID はここを正とする（docs/design.md の「2. Figma ファイル」）。Figma にフレームを足したらここにも足す。
 * 埋め込みは Figma の画面をそのまま出すので、見る人のブラウザが Figma にログインしていてファイルを見られる必要がある。
 * アクセストークンは使わない（type: 'figma' の埋め込み）。
 */
const FIGMA_FILE = 'https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk'

export const FIGMA_FRAMES = {
  tokenColor: { name: 'Tokens / Color', nodeId: '1-56' },
  tokenTypography: { name: 'Tokens / Typography', nodeId: '1-139' },
  tokenRadiusShadow: { name: 'Tokens / Radius / Shadow', nodeId: '1-160' },
  button: { name: 'Components / Button', nodeId: '4-35' },
  badge: { name: 'Components / Badge', nodeId: '4-49' },
  badgeMapping: { name: 'Components / Badge の対応', nodeId: '4-73' },
  textField: { name: 'Components / TextField', nodeId: '4-71' },
  list1280: { name: 'Screens / 一覧 1280', nodeId: '5-2' },
  list1024: { name: 'Screens / 一覧 1024', nodeId: '8-221' },
  list768: { name: 'Screens / 一覧 768', nodeId: '8-76' },
  list375: { name: 'Screens / 一覧 375', nodeId: '7-52' },
  list375Filter: { name: 'Screens / 一覧 375 絞り込み', nodeId: '9-170' },
  detail1280: { name: 'Screens / 詳細 1280', nodeId: '10-185' },
  detail1280Error: { name: 'Screens / 詳細 1280 入力エラー', nodeId: '12-324' },
  detail768: { name: 'Screens / 詳細 768', nodeId: '11-205' },
  detail375: { name: 'Screens / 詳細 375', nodeId: '12-225' },
} as const

export type FigmaFrameKey = keyof typeof FIGMA_FRAMES

/** `parameters.design` に渡す形。複数渡すと Design パネルにタブで並ぶ */
export function figmaDesign(...keys: FigmaFrameKey[]) {
  const configs = keys.map(key => ({
    type: 'figma' as const,
    name: FIGMA_FRAMES[key].name,
    url: `${FIGMA_FILE}?node-id=${FIGMA_FRAMES[key].nodeId}`,
  }))
  return configs.length === 1 ? configs[0] : configs
}
