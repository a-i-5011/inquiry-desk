/* eslint-disable */
import * as types from './graphql';



/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "mutation AddResponse($inquiryId: ID!, $input: AddResponseInput!) {\n  addResponse(inquiryId: $inquiryId, input: $input) {\n    inquiry {\n      id\n      status\n      priority\n      assignee {\n        id\n        name\n      }\n      nextActionDate\n    }\n    fieldErrors {\n      field\n      message\n    }\n  }\n}": typeof types.AddResponseDocument,
    "query InquiryDetail($id: ID!) {\n  inquiry(id: $id) {\n    id\n    receivedAt\n    updatedAt\n    channel\n    subject\n    body\n    category\n    priority\n    status\n    assignee {\n      id\n      name\n    }\n    nextActionDate\n    customer {\n      name\n      company\n      email\n      phone\n    }\n    responses {\n      id\n      createdAt\n      staff {\n        id\n        name\n      }\n      content\n      changes {\n        field\n        before\n        after\n      }\n    }\n  }\n}": typeof types.InquiryDetailDocument,
    "query InquiryList($filter: InquiryFilter, $sort: InquirySort, $page: Int, $perPage: Int) {\n  inquiries(filter: $filter, sort: $sort, page: $page, perPage: $perPage) {\n    items {\n      id\n      receivedAt\n      subject\n      category\n      priority\n      status\n      assignee {\n        id\n        name\n      }\n    }\n    total\n    page\n    perPage\n  }\n}": typeof types.InquiryListDocument,
    "query StaffMembers {\n  staffMembers {\n    id\n    name\n  }\n}": typeof types.StaffMembersDocument,
};
const documents: Documents = {
    "mutation AddResponse($inquiryId: ID!, $input: AddResponseInput!) {\n  addResponse(inquiryId: $inquiryId, input: $input) {\n    inquiry {\n      id\n      status\n      priority\n      assignee {\n        id\n        name\n      }\n      nextActionDate\n    }\n    fieldErrors {\n      field\n      message\n    }\n  }\n}": types.AddResponseDocument,
    "query InquiryDetail($id: ID!) {\n  inquiry(id: $id) {\n    id\n    receivedAt\n    updatedAt\n    channel\n    subject\n    body\n    category\n    priority\n    status\n    assignee {\n      id\n      name\n    }\n    nextActionDate\n    customer {\n      name\n      company\n      email\n      phone\n    }\n    responses {\n      id\n      createdAt\n      staff {\n        id\n        name\n      }\n      content\n      changes {\n        field\n        before\n        after\n      }\n    }\n  }\n}": types.InquiryDetailDocument,
    "query InquiryList($filter: InquiryFilter, $sort: InquirySort, $page: Int, $perPage: Int) {\n  inquiries(filter: $filter, sort: $sort, page: $page, perPage: $perPage) {\n    items {\n      id\n      receivedAt\n      subject\n      category\n      priority\n      status\n      assignee {\n        id\n        name\n      }\n    }\n    total\n    page\n    perPage\n  }\n}": types.InquiryListDocument,
    "query StaffMembers {\n  staffMembers {\n    id\n    name\n  }\n}": types.StaffMembersDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation AddResponse($inquiryId: ID!, $input: AddResponseInput!) {\n  addResponse(inquiryId: $inquiryId, input: $input) {\n    inquiry {\n      id\n      status\n      priority\n      assignee {\n        id\n        name\n      }\n      nextActionDate\n    }\n    fieldErrors {\n      field\n      message\n    }\n  }\n}"): typeof import('./graphql').AddResponseDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query InquiryDetail($id: ID!) {\n  inquiry(id: $id) {\n    id\n    receivedAt\n    updatedAt\n    channel\n    subject\n    body\n    category\n    priority\n    status\n    assignee {\n      id\n      name\n    }\n    nextActionDate\n    customer {\n      name\n      company\n      email\n      phone\n    }\n    responses {\n      id\n      createdAt\n      staff {\n        id\n        name\n      }\n      content\n      changes {\n        field\n        before\n        after\n      }\n    }\n  }\n}"): typeof import('./graphql').InquiryDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query InquiryList($filter: InquiryFilter, $sort: InquirySort, $page: Int, $perPage: Int) {\n  inquiries(filter: $filter, sort: $sort, page: $page, perPage: $perPage) {\n    items {\n      id\n      receivedAt\n      subject\n      category\n      priority\n      status\n      assignee {\n        id\n        name\n      }\n    }\n    total\n    page\n    perPage\n  }\n}"): typeof import('./graphql').InquiryListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query StaffMembers {\n  staffMembers {\n    id\n    name\n  }\n}"): typeof import('./graphql').StaffMembersDocument;


export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}
