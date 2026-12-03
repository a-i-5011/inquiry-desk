/**
 * ログイン中のスタッフ。認証は作らないので、架空の1名に固定する（要件定義 4.5）。
 * ダミーのスタッフ一覧（server/utils/seed.ts）の先頭と、画面の useCurrentStaff の両方がこれを使う。
 */
export const LOGGED_IN_STAFF = {
  id: 'staff-01',
  name: '山田 花子',
} as const
