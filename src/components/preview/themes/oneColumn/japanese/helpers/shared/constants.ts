import type { ThemePalette } from '@/components/preview/themes/shared';

/** Forms are black on white by convention, so each theme has the one palette. */
export const PALETTES = {
  default: {
    bg: '#ffffff',
    bgLight: '#eeeeee',
    primary: '#000000',
    textMain: '#000000',
    textMuted: '#333333',
    border: '#000000',
    text: '#000000',
  },
} satisfies Record<string, ThemePalette>;

export type JapanesePaletteId = keyof typeof PALETTES;

/**
 * The fixed wording of the two documents. Not locale keys: a rirekisho is
 * Japanese whatever language the app or the CV is set to.
 */
export const FORM_TEXT = {
  rirekisho: '履歴書',
  keireki: '職務経歴書',
  asOf: '現在',
  kana: 'ふりがな',
  name: '氏名',
  birth: '生年月日',
  gender: '性別',
  address: '現住所',
  contact: '連絡先',
  phone: '電話',
  email: 'メール',
  year: '年',
  month: '月',
  history: '学歴・職歴',
  education: '学歴',
  work: '職歴',
  licences: '免許・資格',
  motivation: '志望の動機、特技、アピールポイントなど',
  requests: '本人希望記入欄',
  enrolled: '入学',
  enrolling: '入学予定',
  graduated: '卒業',
  completed: '修了',
  graduating: '卒業見込み',
  completing: '修了見込み',
  studying: '在学中',
  joined: '入社',
  joining: '入社予定',
  left: '退職',
  leaving: '退職予定',
  toPresent: '現在に至る',
  end: '以上',
  obtained: '取得',
  summary: '職務要約',
  career: '職務経歴',
  selfPromotion: '自己PR',
} as const;

/** A4 geometry in mm, shared by the preview and the PDF. */
export const FORM_MM = {
  marginX: 14,
  marginY: 14,
  side: 42,
  photoWidth: 30,
  photoHeight: 40,
  year: 18,
  month: 11,
} as const;
