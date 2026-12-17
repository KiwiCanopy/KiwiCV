import { isThemeOffered } from '@/components/preview/themeIds';
import {
  ageOn,
  parseFormDate,
} from '@/components/preview/themes/oneColumn/japanese/helpers/shared/dates';
import { buildKeireki } from '@/components/preview/themes/oneColumn/japanese/helpers/shared/keireki';
import { buildRirekisho } from '@/components/preview/themes/oneColumn/japanese/helpers/shared/rirekisho';
import { buildJapaneseResume } from '@/test/japaneseResume';
import { describe, expect, it } from 'vitest';

const TODAY = new Date(2026, 3, 1);
const resume = () => buildJapaneseResume('japanese_set');
const texts = (rows: { text: string }[]) => rows.map(({ text }) => text);

describe('rirekisho', () => {
  it('lists school, then every employer oldest first with a joining and a leaving row', () => {
    expect(texts(buildRirekisho(resume(), TODAY).history)).toEqual([
      '学歴',
      'サンプル大学　工学部情報工学科　入学',
      'サンプル大学　工学部情報工学科（学士）卒業',
      '',
      '職歴',
      'サンプルソフト株式会社　入社',
      'サンプルソフト株式会社　退職',
      '株式会社サンプルペイ　入社',
      '現在に至る',
      '以上',
    ]);
  });

  it('grows with the entries and never drops one', () => {
    const { history } = buildRirekisho(buildJapaneseResume('rirekisho', { jobs: 30 }), TODAY);
    expect(history.filter(({ text }) => text.endsWith('入社'))).toHaveLength(30);
    expect(history.filter(({ text }) => text.endsWith('退職'))).toHaveLength(29);
  });

  it('marks study and graduation that lie ahead', () => {
    const data = resume();
    data.education[0].endDate = '2027-03';
    expect(texts(buildRirekisho(data, TODAY).history)).toContain(
      'サンプル大学　工学部情報工学科（学士）卒業見込み',
    );
    data.education[0].endDate = '';
    expect(texts(buildRirekisho(data, TODAY).history)).toContain(
      'サンプル大学　工学部情報工学科（学士）在学中',
    );
  });

  it('never states a future start as having happened', () => {
    const data = resume();
    data.work = [{ ...data.work[0], startDate: '2027-04', endDate: '' }];
    data.education = [{ ...data.education[0], startDate: '2027-04', endDate: '' }];
    expect(texts(buildRirekisho(data, TODAY).history)).toEqual([
      '学歴',
      'サンプル大学　工学部情報工学科　入学予定',
      '',
      '職歴',
      '株式会社サンプルペイ　入社予定',
      '以上',
    ]);
  });

  it('claims neither start nor end for an undated entry', () => {
    const data = resume();
    data.education = [];
    data.work = [{ ...data.work[0], startDate: '', endDate: '' }];
    expect(texts(buildRirekisho(data, TODAY).history)).toEqual([
      '職歴',
      '株式会社サンプルペイ',
      '以上',
    ]);
  });

  it('reads two adjoining roles at one company as one employment, and a gap as two', () => {
    const data = resume();
    data.education = [];
    const role = (startDate: string, endDate: string) => ({ ...data.work[0], startDate, endDate });
    data.work = [role('2020-04', ''), role('2018-04', '2020-03')];
    expect(buildRirekisho(data, TODAY).history.slice(1, -1)).toMatchObject([
      { year: '2018', month: '4', text: '株式会社サンプルペイ　入社' },
      { text: '現在に至る' },
    ]);
    // A shorter role inside a longer one ends neither.
    data.work = [role('2015-04', '2016-03'), role('2010-04', '2020-03')];
    expect(buildRirekisho(data, TODAY).history.slice(1, -1)).toMatchObject([
      { year: '2010', text: '株式会社サンプルペイ　入社' },
      { year: '2020', text: '株式会社サンプルペイ　退職' },
    ]);
    data.work = [role('2022-04', ''), role('2018-04', '2020-03')];
    expect(texts(buildRirekisho(data, TODAY).history).filter((t) => /入社$/.test(t))).toHaveLength(
      2,
    );
  });

  it('reads bare years without inventing a resignation or an impossible order', () => {
    const data = resume();
    data.education = [];
    const jobs = (...spans: [string, string, string][]) => {
      data.work = spans.map(([name, startDate, endDate]) => ({
        ...data.work[0],
        name,
        startDate,
        endDate,
      }));
      return texts(buildRirekisho(data, TODAY).history).slice(1, -1);
    };
    expect(jobs(['A社', '2018', '2020'], ['A社', '2020', ''])).toEqual(['A社　入社', '現在に至る']);
    expect(jobs(['A社', '2020-04', '2020'])).toEqual(['A社　入社', 'A社　退職']);
    expect(jobs(['A社', '2018', '2020'], ['B社', '2020-04', ''])).toEqual([
      'A社　入社',
      'A社　退職',
      'B社　入社',
      '現在に至る',
    ]);
    expect(jobs(['A社', '2018-04', '2026'])).toEqual(['A社　入社', 'A社　退職予定']);
    expect(jobs(['A社', '2015', '2019'], ['A社', '2020', ''])).toEqual(['A社　入社', '現在に至る']);
    const moved = ['A社　入社', 'A社　退職', 'B社　入社', '現在に至る'];
    // This year's end is behind once the next job has begun, whichever is listed first.
    expect(jobs(['A社', '2018-04', '2026'], ['B社', '2026-03', ''])).toEqual(moved);
    expect(jobs(['B社', '2026', ''], ['A社', '2018-04', '2026'])).toEqual(moved);
    expect(jobs(['A社', '2018-04', '2026'], ['B社', '2026-10', ''])).toEqual([
      'A社　入社',
      'A社　退職予定',
      'B社　入社予定',
    ]);
    // A bare start year follows the end that falls in it, but not past its own end.
    expect(jobs(['B社', '2020', ''], ['A社', '2015-04', '2020-03'])).toEqual(moved);
    expect(jobs(['B社', '2020', ''], ['A社', '2020-01', '2020-03'])).toEqual(moved);
    expect(jobs(['A社', '2015-04', '2020-09'], ['B社', '2020', '2020-02'])).toEqual([
      'A社　入社',
      'B社　入社',
      'B社　退職',
      'A社　退職',
    ]);
  });

  it('claims neither an unbroken nor an ended employment the dates do not show', () => {
    const data = resume();
    data.education = [];
    const rows = (...spans: [string, string, string][]) => {
      data.work = spans.map(([name, startDate, endDate]) => ({
        ...data.work[0],
        name,
        startDate,
        endDate,
      }));
      return texts(buildRirekisho(data, TODAY).history).slice(1, -1);
    };
    const returned = ['A社　入社', 'A社　退職', 'A社　入社', '現在に至る'];
    expect(rows(['A社', '2018', '2025'], ['A社', '2026-10', ''])).toEqual([
      'A社　入社',
      'A社　退職',
      'A社　入社予定',
    ]);
    expect(rows(['A社', '2015-04', '2019-01'], ['A社', '2020', ''])).toEqual(returned);
    expect(rows(['A社', '2015', '2019'], ['A社', '2020-12', ''])).toEqual(returned);
    expect(rows(['A社', '2015', '2019-12'], ['A社', '2020', ''])).toEqual([
      'A社　入社',
      '現在に至る',
    ]);
    // Another employer in the gap makes it a return; one alongside does not.
    const between = rows(
      ['A社', '2015', '2019'],
      ['B社', '2019-04', '2020-03'],
      ['A社', '2020', ''],
    );
    expect(between.filter((row) => row.startsWith('A社'))).toEqual(returned.slice(0, 3));
    expect(
      rows(['A社', '2015', '2019'], ['B社', '2016-04', '2020-03'], ['A社', '2020', '']),
    ).not.toContain('A社　退職');

    // Nor does one that began after the second role ended, one still running, or a nameless one.
    const unbroken = (...spans: [string, string, string][]) =>
      rows(...spans).filter((row) => row === 'A社　入社').length === 1;
    const promoted: [string, string, string][] = [
      ['A社', '2015-04', '2019'],
      ['A社', '2020', '2020-06'],
    ];
    expect(unbroken(...promoted, ['B社', '2020-07', '2020-12'])).toBe(true);
    expect(unbroken(...promoted, ['B社', '2020-04', '2020-05'])).toBe(false);
    expect(unbroken(...promoted, ['B社', '2020-04', '2021-03'])).toBe(true);
    expect(
      unbroken(['A社', '2018-04', '2025'], ['B社', '2026-03', '2026-09'], ['A社', '2026', '']),
    ).toBe(true);
    data.work[0].position = '';
    expect(
      unbroken(['A社', '2015-04', '2019'], ['', '2020-04', '2020-05'], ['A社', '2020', '']),
    ).toBe(true);
    // Within one year, a job alongside does not turn a promotion into a return.
    expect(unbroken(['A社', '2015-04', '2020'], ['B社', '2020', '2020'], ['A社', '2020', ''])).toBe(
      true,
    );
    // Without a start there is no joining row to continue from.
    expect(rows(['A社', '', '2024'], ['A社', '2025', ''])).toEqual([
      'A社　退職',
      'A社　入社',
      '現在に至る',
    ]);

    const leaving = (...spans: [string, string, string][]) =>
      rows(...spans).filter((row) => /退職/.test(row));
    // Two open ends prove nothing about each other, nor does a job already over or begun before.
    expect(leaving(['A社', '2026-02', '2026'], ['B社', '2026-02', '2026'])).toEqual([
      'A社　退職予定',
      'B社　退職予定',
    ]);
    expect(leaving(['A社', '2018-04', '2026'], ['B社', '2026-02', '2026-03'])).toEqual([
      'B社　退職',
      'A社　退職予定',
    ]);
    for (const start of ['2026-03', '2026', '']) {
      expect(leaving(['A社', start, '2026'], ['B社', '2026-02', ''])).toEqual(['A社　退職予定']);
    }
  });

  it('breaks a tie between jobs by which ended first', () => {
    const data = resume();
    data.education = [];
    const job = (name: string, startDate: string, endDate: string) => ({
      ...data.work[0],
      name,
      startDate,
      endDate,
    });
    const rows = () => texts(buildRirekisho(data, TODAY).history).slice(1, -1);
    data.work = [job('B社', '2020', ''), job('A社', '', '2020-06')];
    expect(rows()).toEqual(['A社　退職', 'B社　入社', '現在に至る']);
    // An end still ahead does not hold back a job that has begun.
    data.work = [
      job('C社', '2026-03', ''),
      job('B社', '2026', ''),
      job('A社', '2015-04', '2026-09'),
    ];
    expect(rows()).toEqual(['A社　入社', 'B社　入社', 'C社　入社', '現在に至る', 'A社　退職予定']);
  });

  it('reads a degree ending this year as finished only once another school has begun', () => {
    const data = resume();
    const degree = { ...data.education[0], startDate: '2022-04', endDate: '2026' };
    data.education = [degree];
    data.work = [{ ...data.work[0], startDate: '2026-01', endDate: '' }];
    expect(texts(buildRirekisho(data, TODAY).history)[2]).toMatch(/卒業見込み$/);
    const nameless = { ...degree, institution: '', area: '', studyType: '' };
    data.education = [degree, { ...nameless, startDate: '2026-04', endDate: '' }];
    expect(texts(buildRirekisho(data, TODAY).history)[2]).toMatch(/卒業見込み$/);
    data.education = [degree, { ...degree, startDate: '2026-04', endDate: '' }];
    expect(texts(buildRirekisho(data, TODAY).history)[2]).toMatch(/卒業$/);
  });

  it('places what lies ahead after the present', () => {
    const data = resume();
    data.education = [];
    data.work = [
      { ...data.work[0], name: 'A社', startDate: '2018-04', endDate: '' },
      { ...data.work[0], name: 'B社', startDate: '2027-04', endDate: '' },
    ];
    expect(texts(buildRirekisho(data, TODAY).history).slice(1, -1)).toEqual([
      'A社　入社',
      '現在に至る',
      'B社　入社予定',
    ]);
  });

  it('keeps overlapping jobs in date order', () => {
    const data = resume();
    const job = (name: string, startDate: string, endDate: string) => ({
      ...data.work[0],
      name,
      startDate,
      endDate,
    });
    data.education = [];
    data.work = [job('B社', '2015-04', '2016-03'), job('A社', '2010-04', '2020-03')];
    const years = buildRirekisho(data, TODAY).history.map(({ year }) => year);
    expect(years.filter(Boolean)).toEqual(['2010', '2015', '2016', '2020']);
  });

  it('takes a postgraduate degree from the degree, not from letters in a school name', () => {
    const data = resume();
    const closing = (institution: string, studyType: string) => {
      data.education = [{ ...data.education[0], institution, studyType }];
      return texts(buildRirekisho(data, TODAY).history)[2];
    };
    expect(closing('St. Joseph Design College', 'Bachelor')).toMatch(/卒業$/);
    expect(closing('サンプル大学', 'Ph.D.')).toMatch(/修了$/);
    expect(closing('サンプル大学大学院', '')).toMatch(/修了$/);
    for (const degree of ['MBA', 'MSc', 'M.Sc.', 'M.A.', 'MEng', 'MFA', 'MPH', 'MPA', 'MRes']) {
      expect(closing('サンプル大学', degree)).toMatch(/修了$/);
    }
    expect(closing('サンプル大学', 'B.A.')).toMatch(/卒業$/);
    data.education = [{ ...data.education[0], institution: '', area: '', studyType: '学士' }];
    expect(texts(buildRirekisho(data, TODAY).history).slice(1, 3)).toEqual([
      '学士　入学',
      '学士　卒業',
    ]);
  });

  it('prints one postal mark and one prefecture, and leaves a Latin address spaced', () => {
    const data = resume();
    const address = (location: Partial<typeof data.basics.location>) => {
      data.basics.location = { ...data.basics.location, ...location };
      return buildRirekisho(data, TODAY).address;
    };
    expect(
      address({
        region: '東京都',
        city: '東京都千代田区',
        address: '丸の内1-1',
        postalCode: '〒100-0005',
      }),
    ).toBe('〒100-0005　東京都千代田区丸の内1-1');
    expect(
      address({ region: '大阪府', city: '大阪', address: '北区梅田1-1', postalCode: '530-0001' }),
    ).toBe('〒530-0001　大阪府大阪北区梅田1-1');
    expect(address({ region: 'Tokyo', city: 'Shibuya', address: '1-2-3 Jingumae' })).not.toContain(
      'TokyoShibuya',
    );
  });

  it('leaves out a hidden entry', () => {
    const data = resume();
    data.meta.content.hiddenSections = ['work'];
    expect(texts(buildRirekisho(data, TODAY).history)).not.toContain('職歴');
  });

  it('prints no birth, gender or contact cell that was left blank', () => {
    const data = resume();
    data.japaneseForm = { ...data.japaneseForm, birthDate: '', contactAddress: '' };
    const model = buildRirekisho(data, TODAY);
    expect(model.birth).toBe('');
    expect(model.gender).toBe('');
  });

  it('counts completed years only', () => {
    const birth = parseFormDate('1994-04-12')!;
    expect(ageOn(birth, new Date(2026, 3, 11))).toBe(31);
    expect(ageOn(birth, new Date(2026, 3, 12))).toBe(32);
    expect(ageOn(parseFormDate('1994')!, TODAY)).toBeNull();
  });
});

describe('shokumu keirekisho', () => {
  it('writes a set level as a word and leaves an unset one out', () => {
    const skills = buildKeireki(resume(), TODAY).sections.find(({ id }) => id === 'skills');
    expect(skills?.lines).toEqual(['TypeScript（エキスパート）：React、Node.js', 'PostgreSQL']);
  });

  it('keeps the newest employer first', () => {
    const work = buildKeireki(resume(), TODAY).sections.find(({ id }) => id === 'work');
    expect(work?.heading).toBe('職務経歴');
    expect(work?.entries.map(({ title }) => title)).toEqual([
      '株式会社サンプルペイ',
      'サンプルソフト株式会社',
    ]);
  });
});

describe('the picker', () => {
  it('offers the forms for a Japanese CV, and keeps the active one', () => {
    expect(isThemeOffered('rirekisho', 'ja', 'lunar')).toBe(true);
    expect(isThemeOffered('rirekisho', 'de', 'lunar')).toBe(false);
    expect(isThemeOffered('rirekisho', 'de', 'rirekisho')).toBe(true);
    expect(isThemeOffered('lunar', 'de', 'rirekisho')).toBe(true);
  });
});
