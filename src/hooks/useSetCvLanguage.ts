import { useCallback } from 'react';

import { resolveThemeId } from '@/components/preview/themeIds';
import { useTranslation } from '@/hooks/useTranslation';
import type { LocaleCode } from '@/locales';
import { useResumeStore } from '@/store/resume/useResumeStore';
import { useToastStore } from '@/store/ui/useToastStore';
import { withCvLanguage } from '@/utils/cvLanguage';

/** Sets the CV language, and says so when the template changed with it. */
export function useSetCvLanguage() {
  const { t } = useTranslation();
  const updateMeta = useResumeStore((state) => state.updateMeta);
  const addToast = useToastStore((state) => state.addToast);

  return useCallback(
    (locale: LocaleCode) => {
      const { theme } = useResumeStore.getState().resume.meta;
      const next = withCvLanguage(theme, locale);
      updateMeta({ theme: next });
      if (next.name === theme.name) return;
      const template = t(`themes.names.${resolveThemeId(next.name)}`);
      addToast(t('editor.resume_language.template_switched', { template }), 'info');
    },
    [t, updateMeta, addToast],
  );
}
