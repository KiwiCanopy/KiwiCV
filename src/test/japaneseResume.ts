import { type ResumeData, createDefaultJapaneseForm, initialResumeState } from '@/types/resume';

/**
 * A realistic Japanese application: every form field filled, a past and a
 * current employer. `jobs` adds employers and `highlights` lengthens the current
 * one, for looking at page overflow.
 */
export function buildJapaneseResume(
  themeId: string,
  options: { jobs?: number; highlights?: number } = {},
): ResumeData {
  const data = structuredClone(initialResumeState) as ResumeData;
  data.meta.theme.name = themeId;
  data.meta.theme.locale = 'ja';
  data.meta.theme.params!.footerDate = '2026年4月1日現在';
  data.basics = {
    ...data.basics,
    name: '山田 太郎',
    label: 'バックエンドエンジニア',
    image: '/images/mok_image.png',
    email: 'taro@example.com',
    phone: '090-1234-5678',
    url: '',
    summary:
      '大学卒業後、受託開発会社でWebアプリケーションの設計・開発に従事。\n現在は決済基盤の開発リーダーとして、6名のチームを率いています。',
    location: {
      address: '千代田区丸の内1-1-1 サンプルマンション101号室',
      postalCode: '100-0005',
      city: '東京',
      countryCode: 'JP',
      region: '東京都',
    },
    profiles: [],
  };
  data.japaneseForm = {
    ...createDefaultJapaneseForm(),
    nameKana: 'やまだ たろう',
    addressKana: 'とうきょうと ちよだく まるのうち',
    birthDate: '1994-04-12',
    contactPostalCode: '530-0001',
    contactAddress: '大阪府大阪市北区梅田1-1-1',
    contactPhone: '06-1234-5678',
    motivation:
      '貴社の決済サービスが地域の小売店を支えている点に共感し、志望いたしました。\n基盤開発の経験を、安定したサービス運営に活かしたいと考えております。',
    selfPromotion:
      '要件が曖昧な段階から関係者と対話し、小さく検証しながら形にすることを得意としています。',
    requests: '貴社規定に従います。',
  };
  const job = (
    name: string,
    position: string,
    startDate: string,
    endDate: string,
  ): ResumeData['work'][number] => ({
    name,
    position,
    location: '東京',
    url: '',
    startDate,
    endDate,
    summary: '決済基盤の設計、開発および運用を担当。',
    highlights: ['処理時間を40%短縮', '新人エンジニア3名の育成を担当'],
    visible: true,
  });
  data.work = [
    job('株式会社サンプルペイ', '開発リーダー', '2021-10', ''),
    job('サンプルソフト株式会社', 'エンジニア', '2017-04', '2021-09'),
    ...Array.from({ length: Math.max(0, (options.jobs ?? 2) - 2) }, (_, index) =>
      job(`サンプル商事${index + 1}株式会社`, '担当', `${2016 - index}-04`, `${2017 - index}-03`),
    ),
  ];
  if (options.highlights) {
    data.work[0].highlights = Array.from(
      { length: options.highlights },
      (_, index) => `案件${index + 1}の設計と開発`,
    );
  }
  data.education = [
    {
      institution: 'サンプル大学',
      area: '工学部情報工学科',
      studyType: '学士',
      startDate: '2013-04',
      endDate: '2017-03',
      score: '',
      location: '',
      url: '',
      courses: [],
      visible: true,
    },
  ];
  data.certificates = [
    { name: '応用情報技術者試験 合格', issuer: '', date: '2018-12', url: '', visible: true },
    { name: '普通自動車第一種運転免許', issuer: '', date: '2014-08', url: '', visible: true },
  ];
  data.skills = [
    { name: 'TypeScript', level: 4, keywords: ['React', 'Node.js'], visible: true },
    { name: 'PostgreSQL', level: 0, keywords: [], visible: true },
  ];
  data.languages = [{ language: '英語', certificate: 'TOEIC 850', level: 4, visible: true }];
  return data;
}
