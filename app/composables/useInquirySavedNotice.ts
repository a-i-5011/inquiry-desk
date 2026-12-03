/**
 * 保存の結果を一覧に伝える知らせ。詳細で入れ、一覧で読んだら消す（一度だけ出す）。
 */
export function useInquirySavedNotice() {
  const state = useState<string | null>('inquirySavedNotice', () => null)

  function set(message: string) {
    state.value = message
  }

  function take(): string | null {
    const message = state.value
    state.value = null
    return message
  }

  return { set, take }
}
