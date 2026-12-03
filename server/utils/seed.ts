/**
 * ダミーデータ。乱数の種を固定し、毎回同じデータを作る（要件定義 5）。
 * 氏名・会社名・連絡先はすべて架空。メールは予約済みドメイン（example.com など）、電話は 000- で始まる形にする。
 */
import { LOGGED_IN_STAFF } from '#shared/utils/loggedInStaff'
import { todayInTokyo } from '#shared/utils/date'
import type { ChannelValue, InquiryCategoryValue, InquiryStatusValue, PriorityValue } from '#shared/utils/options'
import { diffTrackedState, type TrackedState } from './changes'
import { createSeededRandom, type SeededRandom } from './random'
import type { CustomerRecord, InquiryRecord, ResponseRecord, StaffRecord } from './records'

export const SEED = 20261203
export const INQUIRY_COUNT = 100

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
/** データの基準日（2026-12-01 09:00 JST）。受付日はここから過去約90日に散らばる */
const BASE_TIME = Date.UTC(2026, 11, 1, 0, 0)
/** 対応履歴はこの時刻（2026-12-01 18:00 JST）より前に収める */
const LATEST_RESPONSE_TIME = BASE_TIME + 9 * HOUR

export const STAFF: readonly StaffRecord[] = [
  { id: LOGGED_IN_STAFF.id, name: LOGGED_IN_STAFF.name },
  { id: 'staff-02', name: '佐々木 健' },
  { id: 'staff-03', name: '高橋 美咲' },
  { id: 'staff-04', name: '伊藤 大輔' },
  { id: 'staff-05', name: '渡辺 由紀' },
  { id: 'staff-06', name: '中村 翔太' },
  { id: 'staff-07', name: '小林 恵' },
  { id: 'staff-08', name: '加藤 誠' },
]

const SURNAMES: readonly (readonly [string, string])[] = [
  ['田中', 'tanaka'], ['鈴木', 'suzuki'], ['松本', 'matsumoto'], ['井上', 'inoue'],
  ['木村', 'kimura'], ['林', 'hayashi'], ['清水', 'shimizu'], ['山口', 'yamaguchi'],
  ['森', 'mori'], ['池田', 'ikeda'], ['橋本', 'hashimoto'], ['阿部', 'abe'],
  ['石川', 'ishikawa'], ['前田', 'maeda'], ['藤田', 'fujita'], ['岡田', 'okada'],
]
const GIVEN_NAMES: readonly (readonly [string, string])[] = [
  ['太郎', 'taro'], ['一郎', 'ichiro'], ['直子', 'naoko'], ['陽子', 'yoko'], ['修', 'osamu'],
  ['さくら', 'sakura'], ['亮', 'ryo'], ['優子', 'yuko'], ['拓也', 'takuya'], ['真理', 'mari'],
]
/** 架空と分かる会社名にするため、接頭語を「サンプル」「デモ」などに限る */
const COMPANY_PREFIXES = ['サンプル', 'デモ', 'テスト', 'ダミー', '架空'] as const
const COMPANY_SUFFIXES = ['商事', '物産', '精機', 'システムズ', '食品', '建設', '電機', '運輸'] as const
const MAIL_DOMAINS = ['example.com', 'example.net', 'example.org'] as const

interface Template {
  subject: string
  body: string
}

const TEMPLATES: Record<InquiryCategoryValue, readonly Template[]> = {
  PRODUCT: [
    { subject: 'CSV の書き出しで項目を選べますか', body: '一覧画面から CSV を書き出す際、必要な項目だけを選んで出力したいと考えています。設定で項目を絞ることはできますか。' },
    { subject: '利用できる同時接続数について', body: '現在のプランで、同時に何名までログインできるか教えてください。来月から利用者が増える予定です。' },
    { subject: '操作マニュアルの最新版はどこにありますか', body: '社内向けの研修で使うため、最新の操作マニュアルを探しています。ダウンロードできる場所を教えてください。' },
    { subject: '他システムとのデータ連携の方法', body: '社内の会計システムと取引データを連携したいと考えています。連携の方法と、必要な設定を教えてください。' },
    { subject: 'スマートフォンから閲覧できますか', body: '外出先でスマートフォンから内容を確認したいのですが、対応している端末やブラウザを教えてください。' },
    { subject: '権限ごとに表示する画面を分けたい（部署ごとに閲覧できる範囲を変えたいので、設定の方法と注意点をあわせて教えてください）', body: '部署ごとに、閲覧できる画面と編集できる画面を分けたいと考えています。権限の設定方法と、設定するときの注意点を教えてください。' },
  ],
  BILLING: [
    { subject: '請求書の宛名を変更したい', body: '来月の請求分から、請求書の宛名を部署名入りに変更したいです。手続きを教えてください。' },
    { subject: 'プラン変更時の料金の計算について', body: '月の途中で上位のプランに変更した場合、その月の料金はどのように計算されますか。' },
    { subject: '支払い方法を口座振替に変えたい', body: '現在はカード払いですが、口座振替に変更したいです。必要な書類があれば送ってください。' },
    { subject: '契約の更新日を確認したい', body: '年間契約の更新日がいつになっているか確認したいです。自動更新を止める場合の期限も教えてください。' },
    { subject: '領収書の再発行のお願い', body: '先月分の領収書を紛失してしまいました。再発行をお願いできますか。' },
  ],
  BUG: [
    { subject: 'ログイン後に画面が真っ白になる', body: '今朝からログインすると画面が真っ白になり、操作できません。ブラウザを変えても同じです。' },
    { subject: '検索結果の件数が合わない', body: '絞り込み後の件数表示と、実際に表示される行の数が合いません。条件は「今月」「未処理」です。' },
    { subject: '保存ボタンを押すとエラーが出る', body: '登録画面で保存ボタンを押すと「処理に失敗しました」と表示され、保存できません。入力内容は特殊な文字を含んでいません。' },
    { subject: 'メール通知が届かない', body: '担当になったときの通知メールが、先週から届いていません。迷惑メールのフォルダにもありません。' },
    { subject: '日付の表示が1日ずれる', body: '登録した日付が、一覧画面では1日前の日付で表示されます。詳細画面では正しく表示されます。' },
    { subject: '帳票の印刷で文字が切れる', body: '月次の帳票を印刷すると、右端の列の文字が切れてしまいます。用紙サイズは A4 横です。' },
  ],
  OTHER: [
    { subject: '担当営業の連絡先を教えてください', body: '契約内容について相談したいので、担当の営業の方の連絡先を教えてください。' },
    { subject: '年末年始のサポート窓口の営業日', body: '年末年始のサポート窓口の営業日と、休業中の緊急時の連絡方法を教えてください。' },
    { subject: '導入事例の資料がほしい', body: '社内で導入を検討するにあたり、同じ業種の導入事例の資料があれば送ってください。' },
    { subject: '研修の申し込みについて', body: '新任の担当者向けの操作研修に申し込みたいです。日程と費用を教えてください。' },
  ],
}

const RESPONSE_CONTENTS: Record<InquiryStatusValue, readonly string[]> = {
  NEW: [
    '担当者を割り当てました。内容の確認はこれからです。',
  ],
  IN_PROGRESS: [
    '内容を確認しました。担当部署に確認しています。',
    'お客様に電話で状況を伺いました。調査を続けます。',
    '再現手順を確認しています。社内の検証環境で試します。',
    '関連する過去の問い合わせを確認しています。',
  ],
  WAITING: [
    '回答案をメールで送付しました。お客様の確認を待っています。',
    'ご利用の環境（ブラウザと OS）の情報をお客様に依頼しました。',
    '必要な書類をお送りしました。返送を待っています。',
  ],
  RESOLVED: [
    'ご案内した手順で解決したとのご連絡をいただきました。完了とします。',
    '書類を再発行して送付しました。受け取りを確認できたので完了とします。',
    '修正版の適用で解消したことを確認しました。完了とします。',
    'ご質問に回答し、追加のご質問がないことを確認しました。',
  ],
}

function pad(value: number, length: number): string {
  return String(value).padStart(length, '0')
}

function addDaysToDate(time: number, days: number): string {
  return todayInTokyo(new Date(time + days * DAY))
}

function makeCustomer(random: SeededRandom, channel: ChannelValue, index: number): CustomerRecord {
  const [surname, surnameRoman] = random.pick(SURNAMES)
  const [givenName, givenRoman] = random.pick(GIVEN_NAMES)
  const hasCompany = random.chance(0.85)
  const company = hasCompany ? `${random.pick(COMPANY_PREFIXES)}${random.pick(COMPANY_SUFFIXES)}株式会社` : null
  const email = `${givenRoman}.${surnameRoman}${pad(index, 3)}@${random.pick(MAIL_DOMAINS)}`
  const phone = `000-0000-${pad(random.int(0, 9999), 4)}`
  return {
    name: `${surname} ${givenName}`,
    company,
    // 受付経路に合わせて、少なくとも1つの連絡先を持たせる
    email: channel === 'PHONE' && random.chance(0.5) ? null : email,
    phone: channel === 'EMAIL' && random.chance(0.6) ? null : phone,
  }
}

function pickFinalStatus(random: SeededRandom, daysAgo: number): InquiryStatusValue {
  if (daysAgo > 45) return random.weighted([['RESOLVED', 80], ['WAITING', 10], ['IN_PROGRESS', 10]])
  if (daysAgo >= 14) return random.weighted([['RESOLVED', 50], ['WAITING', 15], ['IN_PROGRESS', 25], ['NEW', 10]])
  return random.weighted([['NEW', 45], ['IN_PROGRESS', 25], ['WAITING', 15], ['RESOLVED', 15]])
}

/** 最終の対応状況に至るまでの、対応ごとの状況の並び */
function statusPath(random: SeededRandom, finalStatus: InquiryStatusValue, isAssignedNew: boolean): InquiryStatusValue[] {
  switch (finalStatus) {
    case 'NEW':
      return isAssignedNew ? ['NEW'] : []
    case 'IN_PROGRESS':
      return random.chance(0.5) ? ['IN_PROGRESS'] : ['IN_PROGRESS', 'IN_PROGRESS']
    case 'WAITING':
      return random.weighted<InquiryStatusValue[]>([
        [['WAITING'], 1],
        [['IN_PROGRESS', 'WAITING'], 2],
        [['IN_PROGRESS', 'WAITING', 'WAITING'], 1],
      ])
    case 'RESOLVED':
      return random.weighted<InquiryStatusValue[]>([
        [['RESOLVED'], 1],
        [['IN_PROGRESS', 'RESOLVED'], 2],
        [['IN_PROGRESS', 'WAITING', 'RESOLVED'], 2],
        [['IN_PROGRESS', 'WAITING', 'IN_PROGRESS', 'RESOLVED'], 1],
      ])
  }
}

interface SeedResult {
  staff: StaffRecord[]
  inquiries: InquiryRecord[]
  /** 次に振る対応の連番 */
  nextResponseNumber: number
}

export function createSeedData(): SeedResult {
  const random = createSeededRandom(SEED)
  const drafts: Omit<InquiryRecord, 'id'>[] = []
  const responseDrafts: Omit<ResponseRecord, 'id'>[][] = []

  for (let i = 0; i < INQUIRY_COUNT; i++) {
    // 直近の問い合わせを多めにする（未対応・対応中が一覧の上に来るように）
    const daysAgo = random.chance(0.35) ? random.int(0, 20) : random.int(0, 89)
    const receivedAtTime = BASE_TIME - daysAgo * DAY + random.int(0, 8) * HOUR + random.int(0, 59) * MINUTE
    const channel = random.weighted<ChannelValue>([['WEB', 5], ['EMAIL', 3], ['PHONE', 2]])
    const category = random.weighted<InquiryCategoryValue>([['PRODUCT', 4], ['BILLING', 2], ['BUG', 3], ['OTHER', 1]])
    const template = random.pick(TEMPLATES[category])
    const finalPriority = category === 'BUG'
      ? random.weighted<PriorityValue>([['HIGH', 5], ['MEDIUM', 3], ['LOW', 1]])
      : random.weighted<PriorityValue>([['HIGH', 1], ['MEDIUM', 3], ['LOW', 3]])
    const initialPriority = random.chance(0.15) ? random.pick(['HIGH', 'MEDIUM', 'LOW'] as const) : finalPriority
    const finalStatus = pickFinalStatus(random, daysAgo)
    // 未対応の多くを担当者なしにする（UC-04 の「担当者が未設定」を絞り込めるように）
    const isAssignedNew = finalStatus === 'NEW' && random.chance(0.25)
    const finalAssignee = finalStatus === 'NEW' && !isAssignedNew ? null : random.pick(STAFF).id
    const path = statusPath(random, finalStatus, isAssignedNew)

    // 対応履歴を古い順に作り、状態の変化を記録する
    let state: TrackedState = { status: 'NEW', priority: initialPriority, assigneeId: null, nextActionDate: null }
    const span = LATEST_RESPONSE_TIME - receivedAtTime
    const history: Omit<ResponseRecord, 'id'>[] = []
    path.forEach((status, step) => {
      // 分の単位にそろえる
      const time = receivedAtTime + Math.floor(span * (step + 0.3 + random.next() * 0.6) / (path.length + 0.5) / MINUTE) * MINUTE
      const isActive = status === 'IN_PROGRESS' || status === 'WAITING'
      const next: TrackedState = {
        status,
        priority: finalPriority,
        assigneeId: finalAssignee,
        nextActionDate: isActive ? addDaysToDate(time, random.int(1, 10)) : null,
      }
      history.push({
        createdAt: new Date(time).toISOString(),
        staffId: finalAssignee ?? STAFF[1]!.id,
        content: random.pick(RESPONSE_CONTENTS[status]),
        changes: diffTrackedState(state, next),
      })
      state = next
    })

    const receivedAt = new Date(receivedAtTime).toISOString()
    drafts.push({
      receivedAt,
      // いちばん新しい対応の日時。対応が無ければ受付日時
      updatedAt: history.at(-1)?.createdAt ?? receivedAt,
      channel,
      subject: template.subject,
      body: template.body,
      category,
      priority: path.length > 0 ? finalPriority : initialPriority,
      status: finalStatus,
      assigneeId: finalAssignee,
      nextActionDate: state.nextActionDate,
      customer: makeCustomer(random, channel, i + 1),
      responses: [],
    })
    responseDrafts.push(history)
  }

  // 受付の古い順に ID を振る
  const order = drafts.map((_, index) => index).sort((a, b) => drafts[a]!.receivedAt.localeCompare(drafts[b]!.receivedAt))
  let responseNumber = 1
  const inquiries = order.map((index, position): InquiryRecord => {
    const responses = responseDrafts[index]!.map(response => ({ ...response, id: `RES-${pad(responseNumber++, 6)}` }))
    return {
      ...drafts[index]!,
      id: `INQ-${pad(position + 1, 6)}`,
      responses: responses.reverse(),
    }
  })

  return { staff: [...STAFF], inquiries, nextResponseNumber: responseNumber }
}
