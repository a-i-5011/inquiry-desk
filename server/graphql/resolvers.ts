import { addResponse, findInquiry, findStaff, listInquiries, listStaff } from '../utils/inquiryStore'
import type { StaffRecord } from '../utils/records'
import { PublicGraphQLError } from './errors'
import type { Resolvers } from './generated/resolvers-types'

function staffOf(id: string): StaffRecord {
  const staff = findStaff(id)
  // ダミーデータの整合が崩れたときだけ起きる。中身は yoga が隠す
  if (!staff) throw new Error(`staff not found: ${id}`)
  return staff
}

export const resolvers: Resolvers = {
  Query: {
    inquiries: (_parent, args) => {
      if (args.filter?.assigneeId && args.filter.unassigned) {
        // 画面の作りの誤りなので、入力チェックのエラー（fieldErrors）ではなく GraphQL のエラーにする
        throw new PublicGraphQLError('assigneeId と unassigned は同時に指定できません', 'BAD_USER_INPUT')
      }
      return listInquiries({
        filter: args.filter,
        sort: args.sort,
        page: args.page,
        perPage: args.perPage,
      })
    },
    inquiry: (_parent, args) => findInquiry(args.id) ?? null,
    staffMembers: () => listStaff(),
  },

  Mutation: {
    addResponse: (_parent, args) => {
      const result = addResponse(args.inquiryId, args.input)
      return result.ok
        ? { inquiry: result.inquiry, fieldErrors: [] }
        : { inquiry: null, fieldErrors: result.fieldErrors }
    },
  },

  Inquiry: {
    assignee: parent => (parent.assigneeId === null ? null : staffOf(parent.assigneeId)),
  },

  Response: {
    staff: parent => staffOf(parent.staffId),
  },
}
