export interface CurrentStaff {
  id: string
  name: string
}

/**
 * ログイン中のスタッフ。認証は作らないので、架空の1名に固定する（要件定義 4.5）。
 */
export function useCurrentStaff() {
  return useState<CurrentStaff>('currentStaff', () => ({
    id: 'staff-01',
    name: '山田 花子',
  }))
}
