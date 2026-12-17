import { ALL_THEME_IDS, type ThemeId, isJapaneseForm } from '@/components/preview/themeIds';

/**
 * Every theme that emits a signature footer — all but the Japanese forms, which
 * are not signed; `PdfFooterSection` hides the settings there to match.
 *
 * ⚠️ It was nine until elegant, plain and plain2 were given one. Those three
 * emitted nothing while `PdfFooterSection` was rendered ungated in `DesignTab`
 * with its toggle defaulting to on, so the editor offered a footer, a location
 * and a date on a theme whose export had none. `footerLocation.test.ts` recorded
 * the absence as a *measured fact*, which is not a decision, and no issue, wiki
 * page or comment ever gave one.
 *
 * `signatureCompile.test.ts` holds the complement to exactly one signature, the letter's.
 *
 * Being derived from `ALL_THEME_IDS` also means a thirteenth theme joins every footer sweep
 * by construction instead of by someone remembering.
 */
export const FOOTER_THEMES: readonly ThemeId[] = ALL_THEME_IDS.filter(
  (themeId) => !isJapaneseForm(themeId),
);
