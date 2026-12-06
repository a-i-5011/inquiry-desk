/* eslint-disable */
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** 対応の入力。保存すると問い合わせの対応状況・優先度・担当者・次の対応日も、この値に更新する */
export type AddResponseInput = {
  /** 対応後の担当スタッフの ID。未対応以外では必須 */
  assigneeId?: string | number | null | undefined;
  /** 対応内容。前後の空白を除いて 1〜2000 文字 */
  content: string;
  /** 次の対応日（YYYY-MM-DD、今日以降）。対応中・回答待ちでは必須、完了では空にする */
  nextActionDate?: string | null | undefined;
  /** 対応後の優先度 */
  priority: Priority;
  /** 対応後の対応状況 */
  status: InquiryStatus;
};

/** 問い合わせを受け付けた経路 */
export type Channel =
  /** 問い合わせ窓口へのメール */
  | 'EMAIL'
  /** 電話で受けたもの。受けたスタッフが内容を書き起こす */
  | 'PHONE'
  /** Web サイトの問い合わせフォーム */
  | 'WEB';

/** 問い合わせの種別 */
export type InquiryCategory =
  /** 請求・支払い・契約の手続き */
  | 'BILLING'
  /** 製品が期待どおりに動かないという報告 */
  | 'BUG'
  /** 上のどれにも当たらないもの */
  | 'OTHER'
  /** 製品の使い方や仕様についての質問 */
  | 'PRODUCT';

/** 一覧の絞り込みの条件。指定した条件はすべて満たすもの（AND）を返す */
export type InquiryFilter = {
  /** 担当スタッフの ID。未指定なら絞り込まない */
  assigneeId?: string | number | null | undefined;
  /** 種別。未指定なら絞り込まない */
  category?: InquiryCategory | null | undefined;
  /** 件名・本文・顧客名・会社名の部分一致。前後の空白を除き、100文字を超えた分は切り捨てる */
  keyword?: string | null | undefined;
  /** 対応状況。複数を指定するとどれかに当たるもの。空または未指定なら絞り込まない */
  statuses?: Array<InquiryStatus> | null | undefined;
  /** true で担当者が未設定のものだけ。assigneeId と同時には指定できない */
  unassigned?: boolean | null | undefined;
};

/** 一覧の並び替え */
export type InquirySort =
  /** 優先度の高い順。同じ優先度の中は受付日時の新しい順 */
  | 'PRIORITY_DESC'
  /** 受付日時の古い順 */
  | 'RECEIVED_AT_ASC'
  /** 受付日時の新しい順（既定） */
  | 'RECEIVED_AT_DESC';

/** 問い合わせの対応状況 */
export type InquiryStatus =
  /** 担当者が対応している。担当者と次の対応日が要る */
  | 'IN_PROGRESS'
  /** 受け付けたまま、まだ対応していない。担当者がいなくてもよい */
  | 'NEW'
  /** 対応を終えた。次の対応日は持たない */
  | 'RESOLVED'
  /** 顧客の返事を待っている。担当者と次の対応日が要る */
  | 'WAITING';

/** 対応の優先度 */
export type Priority =
  /** ほかより先に対応する */
  | 'HIGH'
  /** 急がない */
  | 'LOW'
  /** 通常の順で対応する */
  | 'MEDIUM';

export type AddResponseMutationVariables = Exact<{
  inquiryId: string | number;
  input: AddResponseInput;
}>;


export type AddResponseMutation = { addResponse: { inquiry: { id: string, status: InquiryStatus, priority: Priority, nextActionDate: string | null, assignee: { id: string, name: string } | null } | null, fieldErrors: Array<{ field: string, message: string }> } };

export type InquiryDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type InquiryDetailQuery = { inquiry: { id: string, receivedAt: string, updatedAt: string, channel: Channel, subject: string, body: string, category: InquiryCategory, priority: Priority, status: InquiryStatus, nextActionDate: string | null, assignee: { id: string, name: string } | null, customer: { name: string, company: string | null, email: string | null, phone: string | null }, responses: Array<{ id: string, createdAt: string, content: string, staff: { id: string, name: string }, changes: Array<{ field: string, before: string | null, after: string | null }> }> } | null };

export type InquiryListQueryVariables = Exact<{
  filter?: InquiryFilter | null | undefined;
  sort?: InquirySort | null | undefined;
  page?: number | null | undefined;
  perPage?: number | null | undefined;
}>;


export type InquiryListQuery = { inquiries: { total: number, page: number, perPage: number, items: Array<{ id: string, receivedAt: string, subject: string, category: InquiryCategory, priority: Priority, status: InquiryStatus, assignee: { id: string, name: string } | null }> } };

export type StaffMembersQueryVariables = Exact<{ [key: string]: never; }>;


export type StaffMembersQuery = { staffMembers: Array<{ id: string, name: string }> };

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}

export const AddResponseDocument = new TypedDocumentString(`
    mutation AddResponse($inquiryId: ID!, $input: AddResponseInput!) {
  addResponse(inquiryId: $inquiryId, input: $input) {
    inquiry {
      id
      status
      priority
      assignee {
        id
        name
      }
      nextActionDate
    }
    fieldErrors {
      field
      message
    }
  }
}
    `) as unknown as TypedDocumentString<AddResponseMutation, AddResponseMutationVariables>;
export const InquiryDetailDocument = new TypedDocumentString(`
    query InquiryDetail($id: ID!) {
  inquiry(id: $id) {
    id
    receivedAt
    updatedAt
    channel
    subject
    body
    category
    priority
    status
    assignee {
      id
      name
    }
    nextActionDate
    customer {
      name
      company
      email
      phone
    }
    responses {
      id
      createdAt
      staff {
        id
        name
      }
      content
      changes {
        field
        before
        after
      }
    }
  }
}
    `) as unknown as TypedDocumentString<InquiryDetailQuery, InquiryDetailQueryVariables>;
export const InquiryListDocument = new TypedDocumentString(`
    query InquiryList($filter: InquiryFilter, $sort: InquirySort, $page: Int, $perPage: Int) {
  inquiries(filter: $filter, sort: $sort, page: $page, perPage: $perPage) {
    items {
      id
      receivedAt
      subject
      category
      priority
      status
      assignee {
        id
        name
      }
    }
    total
    page
    perPage
  }
}
    `) as unknown as TypedDocumentString<InquiryListQuery, InquiryListQueryVariables>;
export const StaffMembersDocument = new TypedDocumentString(`
    query StaffMembers {
  staffMembers {
    id
    name
  }
}
    `) as unknown as TypedDocumentString<StaffMembersQuery, StaffMembersQueryVariables>;