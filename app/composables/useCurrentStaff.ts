import type { StaffMembersQuery } from '~/graphql/generated/graphql'

export type CurrentStaff = StaffMembersQuery['staffMembers'][number]

/**
 * ログイン中のスタッフ。認証は作らないので、架空の1名に固定する（要件定義 4.5）。
 * 値は shared/utils/loggedInStaff.ts にあり、ダミーのスタッフ一覧の先頭と同じ。
 */
export function useCurrentStaff() {
  return useState<CurrentStaff>('currentStaff', () => ({ ...LOGGED_IN_STAFF }))
}
