const DEFAULT_LIST_PATH = '/inquiries'

/**
 * 詳細を開く前の一覧の URL（ページ・絞り込み・並び替えを含む）を覚えておく（要件定義 FR-D05、D06、D09）。
 * - 一覧から詳細を開くときに remember(route.fullPath) を呼ぶ
 * - 詳細の「一覧へ戻る」と保存後の移動は listPath へ。覚えていなければ（直接開いたとき）既定の一覧
 */
export function useLastInquiryListPath() {
  const state = useState<string | null>('lastInquiryListQuery', () => null)

  function remember(fullPath: string) {
    // 一覧の URL だけを覚える（ほかの画面の URL に戻らないように）
    state.value = fullPath === DEFAULT_LIST_PATH || fullPath.startsWith(`${DEFAULT_LIST_PATH}?`) ? fullPath : null
  }

  const listPath = computed(() => state.value ?? DEFAULT_LIST_PATH)

  return { listPath, remember }
}
