// @vitest-environment jsdom
import { useSetCvLanguage } from '@/hooks/useSetCvLanguage';
import { useResumeStore } from '@/store/resume/useResumeStore';
import { useToastStore } from '@/store/ui/useToastStore';
import { useUIStore } from '@/store/ui/useUIStore';
import { initialResumeState } from '@/types/resume';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const theme = () => useResumeStore.getState().resume.meta.theme;
const setTheme = (patch: { name?: string; locale?: string; palette?: string }) => {
  const { palette, ...rest } = patch;
  useResumeStore.getState().updateMeta({
    theme: {
      ...theme(),
      ...rest,
      params: { ...theme().params, ...(palette ? { palette } : {}) },
    },
  });
};
const switchTo = (locale: 'ja' | 'de') => {
  const { result } = renderHook(() => useSetCvLanguage());
  act(() => result.current(locale));
};
const notices = () => useToastStore.getState().toasts.map(({ message }) => message);

describe('changing the CV language', () => {
  beforeEach(() => {
    useUIStore.setState({ appLanguage: 'en' });
    useToastStore.setState({ toasts: [] });
    useResumeStore.setState({ resume: structuredClone(initialResumeState) });
  });

  it('moves a CV on its starting template to the Japanese set and back, and says so', () => {
    useResumeStore.getState().updateBasics({ name: 'Ada' });
    switchTo('ja');
    expect(theme()).toMatchObject({ name: 'japanese_set', locale: 'ja' });
    expect(notices()).toEqual([expect.stringContaining('Japanese Application Set')]);

    switchTo('de');
    expect(theme()).toMatchObject({ name: 'lunar', locale: 'de' });
    expect(notices().at(-1)).toContain('Lunar');
  });

  it('keeps the layout the user arranged across the round trip', () => {
    useResumeStore.getState().updateMeta({
      content: {
        ...useResumeStore.getState().resume.meta.content,
        order: {
          oneColumn: [],
          twoColumn: { main: ['education', 'work'], sidebar: ['skills'], sidebarPosition: 'right' },
        },
      },
    });
    const before = structuredClone(useResumeStore.getState().resume.meta.content.order.twoColumn);
    switchTo('ja');
    switchTo('de');
    expect(useResumeStore.getState().resume.meta.content.order.twoColumn).toMatchObject({
      sidebarPosition: before.sidebarPosition,
    });
    const { main } = useResumeStore.getState().resume.meta.content.order.twoColumn;
    expect(main.indexOf('education')).toBeLessThan(main.indexOf('work'));
  });

  it('still prints a section added while the CV was Japanese', () => {
    const { resume, updateMeta } = useResumeStore.getState();
    updateMeta({
      content: {
        ...resume.meta.content,
        order: {
          oneColumn: [],
          twoColumn: { main: ['work'], sidebar: [], sidebarPosition: 'right' },
        },
      },
    });
    switchTo('ja');
    useResumeStore.setState((state) => ({
      resume: {
        ...state.resume,
        awards: [{ title: 'Prize', date: '', awarder: '', summary: '', visible: true }] as never,
      },
    }));
    switchTo('de');
    const { twoColumn } = useResumeStore.getState().resume.meta.content.order;
    expect([...twoColumn.main, ...twoColumn.sidebar]).toEqual(['work', 'awards']);
    expect(twoColumn.sidebarPosition).toBe('right');
  });

  it.each([
    ['another template', { name: 'timeless' }, 'ja'],
    ['a recoloured one', { palette: 'ocean' }, 'ja'],
    ['Lunar picked for a Japanese CV', { locale: 'ja' }, 'de'],
    ['a single Japanese form', { name: 'rirekisho', locale: 'ja' }, 'de'],
  ] as const)('leaves %s alone', (_label, patch, locale) => {
    setTheme(patch);
    const { name } = theme();
    switchTo(locale);
    expect(theme()).toMatchObject({ name, locale });
    expect(notices()).toEqual([]);
  });

  it('starts a CV with the set in a Japanese browser, and with Lunar elsewhere', () => {
    const languages = vi.spyOn(window.navigator, 'languages', 'get');
    languages.mockReturnValue(['ja']);
    useResumeStore.getState().resetResume();
    expect(theme()).toMatchObject({ name: 'japanese_set', locale: 'ja' });
    languages.mockReturnValue(['de']);
    useResumeStore.getState().resetResume();
    expect(theme()).toMatchObject({ name: 'lunar', locale: 'de' });
    languages.mockRestore();
  });
});
