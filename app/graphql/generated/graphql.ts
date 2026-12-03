/* eslint-disable */
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type AddResponseInput = {
  assigneeId?: string | number | null | undefined;
  content: string;
  /** YYYY-MM-DD */
  nextActionDate?: string | null | undefined;
  priority: Priority;
  status: InquiryStatus;
};

/** 受付経路（Web フォーム・メール・電話） */
export type Channel =
  | 'EMAIL'
  | 'PHONE'
  | 'WEB';

/** 種別（製品について・料金と契約・不具合・その他） */
export type InquiryCategory =
  | 'BILLING'
  | 'BUG'
  | 'OTHER'
  | 'PRODUCT';

export type InquiryFilter = {
  assigneeId?: string | number | null | undefined;
  category?: InquiryCategory | null | undefined;
  /** 件名・本文・顧客名・会社名の部分一致。前後の空白を除き、100文字を超えた分は切り捨てる */
  keyword?: string | null | undefined;
  /** 空または未指定なら絞り込まない */
  statuses?: Array<InquiryStatus> | null | undefined;
  /** true で担当者が未設定のものだけ。assigneeId と同時には指定できない */
  unassigned?: boolean | null | undefined;
};

/** 一覧の並び替え */
export type InquirySort =
  /** 優先度の高い順。同じ優先度の中は受付日の新しい順 */
  | 'PRIORITY_DESC'
  | 'RECEIVED_AT_ASC'
  | 'RECEIVED_AT_DESC';

/** 対応状況（未対応・対応中・回答待ち・完了） */
export type InquiryStatus =
  | 'IN_PROGRESS'
  | 'NEW'
  | 'RESOLVED'
  | 'WAITING';

/** 優先度 */
export type Priority =
  | 'HIGH'
  | 'LOW'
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