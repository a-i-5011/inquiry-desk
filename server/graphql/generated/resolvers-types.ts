import type { GraphQLResolveInfo } from 'graphql';
import type { InquiryRecord, ResponseRecord, StaffRecord } from '../../utils/records';
import type { GraphQLContext } from '../context';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
};

/** 対応の入力。保存すると問い合わせの対応状況・優先度・担当者・次の対応日も、この値に更新する */
export type AddResponseInput = {
  /** 対応後の担当スタッフの ID。未対応以外では必須 */
  assigneeId?: InputMaybe<Scalars['ID']['input']>;
  /** 対応内容。前後の空白を除いて 1〜2000 文字 */
  content: Scalars['String']['input'];
  /** 次の対応日（YYYY-MM-DD、今日以降）。対応中・回答待ちでは必須、完了では空にする */
  nextActionDate?: InputMaybe<Scalars['String']['input']>;
  /** 対応後の優先度 */
  priority: Priority;
  /** 対応後の対応状況 */
  status: InquiryStatus;
};

/** 対応の追加の結果 */
export type AddResponsePayload = {
  __typename?: 'AddResponsePayload';
  /** 入力チェックのエラー。空なら成功 */
  fieldErrors: Array<FieldError>;
  /** 成功したときの更新後の問い合わせ。入力エラーのときは null */
  inquiry?: Maybe<Inquiry>;
};

/** 問い合わせを受け付けた経路 */
export type Channel =
  /** 問い合わせ窓口へのメール */
  | 'EMAIL'
  /** 電話で受けたもの。受けたスタッフが内容を書き起こす */
  | 'PHONE'
  /** Web サイトの問い合わせフォーム */
  | 'WEB';

/** 問い合わせをした顧客。問い合わせに埋め込まれ、ID は持たない。すべて架空 */
export type Customer = {
  __typename?: 'Customer';
  /** 会社名。個人の問い合わせでは null */
  company?: Maybe<Scalars['String']['output']>;
  /** メールアドレス（予約済みのドメイン）。無ければ null */
  email?: Maybe<Scalars['String']['output']>;
  /** 氏名 */
  name: Scalars['String']['output'];
  /** 電話番号（架空と分かる形）。無ければ null */
  phone?: Maybe<Scalars['String']['output']>;
};

/** 対応で変えた項目。値は生の値（enum の値・スタッフ ID・YYYY-MM-DD）で、表示の言葉は画面で付ける */
export type FieldChange = {
  __typename?: 'FieldChange';
  /** 変えたあとの値。未設定にしたときは null */
  after?: Maybe<Scalars['String']['output']>;
  /** 変える前の値。未設定だったときは null */
  before?: Maybe<Scalars['String']['output']>;
  /** status / priority / assigneeId / nextActionDate のどれか */
  field: Scalars['String']['output'];
};

/** 入力チェックのエラー。欄ごとに返す */
export type FieldError = {
  __typename?: 'FieldError';
  /** status / priority / assigneeId / content / nextActionDate / inquiryId のどれか */
  field: Scalars['String']['output'];
  /** 画面にそのまま出せるエラーの文 */
  message: Scalars['String']['output'];
};

/** 問い合わせ。受け付けた内容と、いまの状態・対応履歴を持つ */
export type Inquiry = {
  __typename?: 'Inquiry';
  /** 担当スタッフ。未割り当てなら null */
  assignee?: Maybe<Staff>;
  /** 本文 */
  body: Scalars['String']['output'];
  /** 種別 */
  category: InquiryCategory;
  /** 受付経路 */
  channel: Channel;
  /** 問い合わせをした顧客 */
  customer: Customer;
  /** 問い合わせの ID（例: INQ-000123） */
  id: Scalars['ID']['output'];
  /** 次の対応日（YYYY-MM-DD）。無ければ null */
  nextActionDate?: Maybe<Scalars['String']['output']>;
  /** 優先度 */
  priority: Priority;
  /** 受付日時（ISO 8601） */
  receivedAt: Scalars['String']['output'];
  /** 対応履歴。新しい順 */
  responses: Array<Response>;
  /** 対応状況 */
  status: InquiryStatus;
  /** 件名 */
  subject: Scalars['String']['output'];
  /** 最終更新の日時（ISO 8601）。受付のときは receivedAt と同じで、対応を足すとその時刻になる */
  updatedAt: Scalars['String']['output'];
};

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
  assigneeId?: InputMaybe<Scalars['ID']['input']>;
  /** 種別。未指定なら絞り込まない */
  category?: InputMaybe<InquiryCategory>;
  /** 件名・本文・顧客名・会社名の部分一致。前後の空白を除き、100文字を超えた分は切り捨てる */
  keyword?: InputMaybe<Scalars['String']['input']>;
  /** 対応状況。複数を指定するとどれかに当たるもの。空または未指定なら絞り込まない */
  statuses?: InputMaybe<Array<InquiryStatus>>;
  /** true で担当者が未設定のものだけ。assigneeId と同時には指定できない */
  unassigned?: InputMaybe<Scalars['Boolean']['input']>;
};

/** 一覧の1ページ分の結果 */
export type InquiryPage = {
  __typename?: 'InquiryPage';
  /** このページの問い合わせ */
  items: Array<Inquiry>;
  /** 範囲内に直したあとのページ */
  page: Scalars['Int']['output'];
  /** 20 か 50。ほかの値は 20 に直す */
  perPage: Scalars['Int']['output'];
  /** 条件に合う全件の数 */
  total: Scalars['Int']['output'];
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

/** 更新の操作 */
export type Mutation = {
  __typename?: 'Mutation';
  /** 対応を追加し、問い合わせの状況・優先度・担当者・次の対応日を更新する。入力チェックのエラーは fieldErrors で返す */
  addResponse: AddResponsePayload;
};


/** 更新の操作 */
export type MutationAddResponseArgs = {
  input: AddResponseInput;
  inquiryId: Scalars['ID']['input'];
};

/** 対応の優先度 */
export type Priority =
  /** ほかより先に対応する */
  | 'HIGH'
  /** 急がない */
  | 'LOW'
  /** 通常の順で対応する */
  | 'MEDIUM';

/** 読み取りの操作 */
export type Query = {
  __typename?: 'Query';
  /** 問い合わせの一覧（絞り込み・並び替え・ページ分け） */
  inquiries: InquiryPage;
  /** 問い合わせ1件。無ければ null */
  inquiry?: Maybe<Inquiry>;
  /** スタッフの一覧。絞り込みと担当者の選択肢に使う */
  staffMembers: Array<Staff>;
};


/** 読み取りの操作 */
export type QueryInquiriesArgs = {
  filter?: InputMaybe<InquiryFilter>;
  page?: InputMaybe<Scalars['Int']['input']>;
  perPage?: InputMaybe<Scalars['Int']['input']>;
  sort?: InputMaybe<InquirySort>;
};


/** 読み取りの操作 */
export type QueryInquiryArgs = {
  id: Scalars['ID']['input'];
};

/** 問い合わせへの1回の対応。対応内容と、そのとき変えた項目を持つ */
export type Response = {
  __typename?: 'Response';
  /** この対応で変えた項目。何も変えなければ空 */
  changes: Array<FieldChange>;
  /** 対応内容（1〜2000 文字） */
  content: Scalars['String']['output'];
  /** 対応した日時（ISO 8601） */
  createdAt: Scalars['String']['output'];
  /** 対応の ID（例: RES-000001） */
  id: Scalars['ID']['output'];
  /** 対応したスタッフ */
  staff: Staff;
};

/** 問い合わせに対応するスタッフ。すべて架空 */
export type Staff = {
  __typename?: 'Staff';
  /** スタッフの ID（例: staff-01） */
  id: Scalars['ID']['output'];
  /** 氏名 */
  name: Scalars['String']['output'];
};



export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = Record<PropertyKey, never>, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;





/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  AddResponseInput: AddResponseInput;
  AddResponsePayload: ResolverTypeWrapper<Omit<AddResponsePayload, 'inquiry'> & { inquiry?: Maybe<ResolversTypes['Inquiry']> }>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  Channel: Channel;
  Customer: ResolverTypeWrapper<Customer>;
  FieldChange: ResolverTypeWrapper<FieldChange>;
  FieldError: ResolverTypeWrapper<FieldError>;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  Inquiry: ResolverTypeWrapper<InquiryRecord>;
  InquiryCategory: InquiryCategory;
  InquiryFilter: InquiryFilter;
  InquiryPage: ResolverTypeWrapper<Omit<InquiryPage, 'items'> & { items: Array<ResolversTypes['Inquiry']> }>;
  InquirySort: InquirySort;
  InquiryStatus: InquiryStatus;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Priority: Priority;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Response: ResolverTypeWrapper<ResponseRecord>;
  Staff: ResolverTypeWrapper<StaffRecord>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  AddResponseInput: AddResponseInput;
  AddResponsePayload: Omit<AddResponsePayload, 'inquiry'> & { inquiry?: Maybe<ResolversParentTypes['Inquiry']> };
  Boolean: Scalars['Boolean']['output'];
  Customer: Customer;
  FieldChange: FieldChange;
  FieldError: FieldError;
  ID: Scalars['ID']['output'];
  Inquiry: InquiryRecord;
  InquiryFilter: InquiryFilter;
  InquiryPage: Omit<InquiryPage, 'items'> & { items: Array<ResolversParentTypes['Inquiry']> };
  Int: Scalars['Int']['output'];
  Mutation: Record<PropertyKey, never>;
  Query: Record<PropertyKey, never>;
  Response: ResponseRecord;
  Staff: StaffRecord;
  String: Scalars['String']['output'];
};

export type AddResponsePayloadResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['AddResponsePayload'] = ResolversParentTypes['AddResponsePayload']> = {
  fieldErrors?: Resolver<Array<ResolversTypes['FieldError']>, ParentType, ContextType>;
  inquiry?: Resolver<Maybe<ResolversTypes['Inquiry']>, ParentType, ContextType>;
};

export type CustomerResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Customer'] = ResolversParentTypes['Customer']> = {
  company?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  phone?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type FieldChangeResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['FieldChange'] = ResolversParentTypes['FieldChange']> = {
  after?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  before?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  field?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type FieldErrorResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['FieldError'] = ResolversParentTypes['FieldError']> = {
  field?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  message?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type InquiryResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Inquiry'] = ResolversParentTypes['Inquiry']> = {
  assignee?: Resolver<Maybe<ResolversTypes['Staff']>, ParentType, ContextType>;
  body?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  category?: Resolver<ResolversTypes['InquiryCategory'], ParentType, ContextType>;
  channel?: Resolver<ResolversTypes['Channel'], ParentType, ContextType>;
  customer?: Resolver<ResolversTypes['Customer'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  nextActionDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  priority?: Resolver<ResolversTypes['Priority'], ParentType, ContextType>;
  receivedAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  responses?: Resolver<Array<ResolversTypes['Response']>, ParentType, ContextType>;
  status?: Resolver<ResolversTypes['InquiryStatus'], ParentType, ContextType>;
  subject?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type InquiryPageResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['InquiryPage'] = ResolversParentTypes['InquiryPage']> = {
  items?: Resolver<Array<ResolversTypes['Inquiry']>, ParentType, ContextType>;
  page?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  perPage?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  total?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type MutationResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  addResponse?: Resolver<ResolversTypes['AddResponsePayload'], ParentType, ContextType, RequireFields<MutationAddResponseArgs, 'input' | 'inquiryId'>>;
};

export type QueryResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  inquiries?: Resolver<ResolversTypes['InquiryPage'], ParentType, ContextType, RequireFields<QueryInquiriesArgs, 'page' | 'perPage' | 'sort'>>;
  inquiry?: Resolver<Maybe<ResolversTypes['Inquiry']>, ParentType, ContextType, RequireFields<QueryInquiryArgs, 'id'>>;
  staffMembers?: Resolver<Array<ResolversTypes['Staff']>, ParentType, ContextType>;
};

export type ResponseResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Response'] = ResolversParentTypes['Response']> = {
  changes?: Resolver<Array<ResolversTypes['FieldChange']>, ParentType, ContextType>;
  content?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  staff?: Resolver<ResolversTypes['Staff'], ParentType, ContextType>;
};

export type StaffResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Staff'] = ResolversParentTypes['Staff']> = {
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type Resolvers<ContextType = GraphQLContext> = {
  AddResponsePayload?: AddResponsePayloadResolvers<ContextType>;
  Customer?: CustomerResolvers<ContextType>;
  FieldChange?: FieldChangeResolvers<ContextType>;
  FieldError?: FieldErrorResolvers<ContextType>;
  Inquiry?: InquiryResolvers<ContextType>;
  InquiryPage?: InquiryPageResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  Response?: ResponseResolvers<ContextType>;
  Staff?: StaffResolvers<ContextType>;
};

