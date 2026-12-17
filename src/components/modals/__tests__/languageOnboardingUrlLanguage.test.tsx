// @vitest-environment jsdom
import { Link, MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';

import { LanguageSyncWrapper, RootLanguageGate } from '@/app/LanguageRouting';
import { LanguageOnboardingModal } from '@/components/modals/LanguageOnboardingModal';
import { type LocaleCode, locales } from '@/locales';
import { useResumeStore } from '@/store/resume/useResumeStore';
import { useUIStore } from '@/store/ui/useUIStore';
import { type ResumeData, initialResumeState } from '@/types/resume';
import { sanitizeResumeData } from '@/utils/validation';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * The dialog offers the browser's language on a bare `/` only. Any other path decides:
 * its locale prefix, or English without one.
 */
const BROWSER_LANGUAGE: LocaleCode = 'de';

const Pathname = () => <output data-testid="pathname">{useLocation().pathname}</output>;

const openAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <LanguageOnboardingModal />
      <Pathname />
      <Link to="/fr">to-fr</Link>
      <Routes>
        <Route path="/" element={<RootLanguageGate />}>
          <Route path="dashboard" />
        </Route>
        <Route path="/ja" element={<LanguageSyncWrapper lang="ja" />} />
        <Route path="/fr" element={<LanguageSyncWrapper lang="fr" />} />
        <Route path="/de" element={<LanguageSyncWrapper lang="de" />} />
      </Routes>
    </MemoryRouter>,
  );

const selects = () => screen.getAllByRole('combobox') as HTMLSelectElement[];
const uiSelect = () => selects()[0];
const cvSelect = () => selects()[1];
const submit = () => fireEvent.submit(document.querySelector('form')!);
const pathname = () => screen.getByTestId('pathname').textContent;
const cvLocale = () => useResumeStore.getState().resume.meta.theme.locale;

/** A stored CV in `locale`, plus whatever the case puts in it. */
const storeCV = (locale: LocaleCode, content: Partial<ResumeData> = {}) =>
  useResumeStore.setState({
    resume: {
      ...initialResumeState,
      ...content,
      meta: {
        ...initialResumeState.meta,
        theme: { ...initialResumeState.meta.theme, locale },
      },
    },
  });

beforeEach(() => {
  vi.spyOn(window.navigator, 'languages', 'get').mockReturnValue([BROWSER_LANGUAGE]);
  useUIStore.setState({ appLanguage: BROWSER_LANGUAGE, firstTimeLanguageSelected: false });
  // The store's own seed, so these cases fail if it stops being the detected language.
  useResumeStore.getState().resetResume();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('LanguageOnboardingModal on a first visit', () => {
  it.each([
    ['/ja', 'ja'],
    ['/dashboard', 'en'],
  ] as const)('follows the language of %s, not the browser', (path, lang) => {
    openAt(path);

    expect(
      screen.getByRole('heading', { name: locales[lang].welcome.onboarding_lang.title }),
    ).toBeTruthy();
    expect(uiSelect().value).toBe(lang);
    expect(cvSelect().value).toBe(lang);

    submit();
    expect(pathname()).toBe(path);
    expect(useUIStore.getState().appLanguage).toBe(lang);
    expect(cvLocale()).toBe(lang);
  });

  it('starts a Japanese CV with the Japanese set', () => {
    openAt('/ja');
    submit();
    expect(useResumeStore.getState().resume.meta.theme.name).toBe('japanese_set');
  });

  it('offers the browser language on a bare / over an English page', () => {
    openAt('/');

    expect(
      screen.getByRole('heading', { name: locales.de.welcome.onboarding_lang.title }),
    ).toBeTruthy();
    expect(uiSelect().closest('[lang]')?.getAttribute('lang')).toBe(BROWSER_LANGUAGE);
    expect(uiSelect().value).toBe(BROWSER_LANGUAGE);
    expect(cvSelect().value).toBe(BROWSER_LANGUAGE);
    expect(pathname()).toBe('/');
    expect(useUIStore.getState().appLanguage).toBe('en');

    submit();
    expect(pathname()).toBe('/de');
    expect(cvLocale()).toBe(BROWSER_LANGUAGE);
  });

  it('stays on / when the visitor picks English there', () => {
    openAt('/');
    fireEvent.change(uiSelect(), { target: { value: 'en' } });

    submit();
    expect(pathname()).toBe('/');
    expect(useUIStore.getState().appLanguage).toBe('en');
  });

  it('keeps what the visitor picks and moves them to it', () => {
    openAt('/ja');
    fireEvent.change(uiSelect(), { target: { value: 'fr' } });
    expect(uiSelect().value).toBe('fr');
    expect(cvSelect().value).toBe('ja');
    fireEvent.change(cvSelect(), { target: { value: 'es' } });

    submit();
    expect(pathname()).toBe('/fr');
    expect(useUIStore.getState().appLanguage).toBe('fr');
    expect(cvLocale()).toBe('es');
  });

  it('lets the visitor pick the browser language back', () => {
    openAt('/ja');
    fireEvent.change(uiSelect(), { target: { value: 'de' } });
    fireEvent.change(cvSelect(), { target: { value: 'de' } });

    submit();
    expect(pathname()).toBe('/de');
    expect(cvLocale()).toBe('de');
  });

  it('keeps a pick and moves the other default when the URL changes under it', () => {
    openAt('/ja');
    fireEvent.change(uiSelect(), { target: { value: 'es' } });
    fireEvent.click(screen.getByText('to-fr'));

    expect(pathname()).toBe('/fr');
    expect(uiSelect().value).toBe('es');
    expect(cvSelect().value).toBe('fr');
  });

  it('still treats an untouched CV as untouched after a reload', () => {
    useResumeStore.setState((state) => ({ resume: sanitizeResumeData(state.resume).sanitized }));
    openAt('/ja');
    expect(cvSelect().value).toBe('ja');
  });

  it.each([
    ['a name', { basics: { ...initialResumeState.basics, name: 'Ada' } }],
    ['only an email', { basics: { ...initialResumeState.basics, email: 'ada@example.com' } }],
    ['a cover letter', { coverLetter: { ...initialResumeState.coverLetter, subject: 'Hi' } }],
    ['a custom section', { customSections: [{ id: 'x', title: 'Talks', items: [] }] as never }],
    ['a held import block', { passthrough: { _notes: 'kept' } }],
  ])('keeps the language of a CV with %s', (_label, content) => {
    storeCV(BROWSER_LANGUAGE, content);
    openAt('/ja');
    expect(uiSelect().value).toBe('ja');
    expect(cvSelect().value).toBe(BROWSER_LANGUAGE);

    submit();
    expect(cvLocale()).toBe(BROWSER_LANGUAGE);
  });

  it('keeps the language of a CV with only a renamed section heading', () => {
    useResumeStore.getState().updateMeta({
      theme: {
        ...useResumeStore.getState().resume.meta.theme,
        params: { sectionLabels: { work: 'Laufbahn' } },
      },
    });
    openAt('/ja');
    expect(cvSelect().value).toBe(BROWSER_LANGUAGE);
  });

  it('keeps a CV language that is not the detected default', () => {
    storeCV('it');
    openAt('/ja');
    expect(cvSelect().value).toBe('it');
  });
});
