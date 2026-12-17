import { ALL_THEME_IDS, type ThemeId, isJapaneseForm } from '@/components/preview/themeIds';
import type { ResumeData } from '@/types/resume';

/**
 * Themes that render whatever sections a CV has. The rirekisho is a fixed form:
 * education, work and licences, and no other section, heading or page break.
 * `previewExportParity.test.ts` holds it to a floor of its own instead.
 */
export const rendersEverySection = (themeId: ThemeId): boolean => themeId !== 'rirekisho';
export const SECTION_THEMES: readonly ThemeId[] = ALL_THEME_IDS.filter(rendersEverySection);

/** Themes whose CV pages print a postal address; a shokumu keirekisho names only the person. */
export const ADDRESS_THEMES: readonly ThemeId[] = ALL_THEME_IDS.filter(
  (themeId) => themeId !== 'shokumu_keirekisho',
);

/**
 * Switches the letter off for a Japanese form. The preview never shows the
 * letter, and only its header carries contact fields the forms leave out, so a
 * preview-against-export sweep would report the letter as a disagreement.
 */
export const withoutFormLetter = (themeId: ThemeId, data: ResumeData): void => {
  if (isJapaneseForm(themeId)) data.coverLetter.enabled = false;
};
