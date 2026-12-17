// @vitest-environment jsdom
import { buildJapaneseResume } from '@/test/japaneseResume';
import { initialResumeState } from '@/types/resume';
import { generateThemedHTML } from '@/utils/html-generator';
import { isResumeEmpty } from '@/utils/placeholder-fallback';
import { withoutJapaneseForm } from '@/utils/resume-export';
import { expect, it } from 'vitest';

it('never publishes the sample person for a CV holding only Japanese form details', async () => {
  const { meta, japaneseForm } = buildJapaneseResume('rirekisho');
  const resume = { ...structuredClone(initialResumeState), meta, japaneseForm };
  const publicResume = withoutJapaneseForm(resume);
  expect(isResumeEmpty(resume)).toBe(false);
  expect(isResumeEmpty(publicResume)).toBe(true);

  const html = await generateThemedHTML(publicResume, 'CV', { withPlaceholders: false });
  const body = html.slice(html.indexOf('<body>'));
  expect(body).toContain('履歴書');
  expect(body).not.toMatch(/Google|taro|1994|志望いたしました/);
});
