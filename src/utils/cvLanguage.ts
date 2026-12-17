import { resolveThemeId, startingTheme } from '@/components/preview/themeIds';
import type { LocaleCode } from '@/locales';
import { type ResumeData, THEME_PARAM_DEFAULTS } from '@/types/resume';

type ResumeTheme = ResumeData['meta']['theme'];

/**
 * The theme block for a CV in another language. The template follows only while
 * it is still the old language's starting one in its own colours; one the user
 * chose or recoloured stays.
 */
export const withCvLanguage = (theme: ResumeTheme, locale: LocaleCode): ResumeTheme => {
  const hasStartingTheme =
    resolveThemeId(theme.name) === startingTheme(theme.locale) &&
    (theme.params?.palette ?? THEME_PARAM_DEFAULTS.palette) === THEME_PARAM_DEFAULTS.palette;
  return { ...theme, locale, name: hasStartingTheme ? startingTheme(locale) : theme.name };
};
