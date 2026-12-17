import type { ChangeEvent } from 'react';

import { BasicsFormField } from '@/components/editor/BasicsForm/BasicsFormField';
import { BasicsFormTextArea } from '@/components/editor/BasicsForm/BasicsFormTextArea';
import { isJapaneseForm, resolveThemeId } from '@/components/preview/themeIds';
import { useEditorBreakpoints } from '@/features/dashboard/layout/EditorLayoutContext';
import { useTranslation } from '@/hooks/useTranslation';
import { useResumeStore } from '@/store/resume/useResumeStore';
import { cn } from '@/utils/cn';

/**
 * The fields only a Japanese application asks for. Shown for a Japanese CV, and
 * while a Japanese theme is active, so nothing it prints is out of reach.
 */
export function JapaneseFormFields() {
  const { t, cvLanguage } = useTranslation();
  const { isStandard } = useEditorBreakpoints();
  const form = useResumeStore((state) => state.resume.japaneseForm);
  const themeName = useResumeStore((state) => state.resume.meta.theme.name);
  const updateJapaneseForm = useResumeStore((state) => state.updateJapaneseForm);

  if (cvLanguage !== 'ja' && !isJapaneseForm(resolveThemeId(themeName))) return null;

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    updateJapaneseForm({ [event.target.name]: event.target.value });

  return (
    <fieldset>
      <legend
        className={cn(
          'text-muted-foreground mb-1 w-full font-semibold tracking-wide uppercase',
          isStandard ? 'text-sm' : 'text-xs',
        )}
      >
        {t('editor.japanese_form.title')}
      </legend>
      <p className="text-muted-foreground mb-4 text-sm">{t('editor.japanese_form.hint')}</p>
      <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-2">
        <BasicsFormField
          label={t('editor.japanese_form.name_kana')}
          name="nameKana"
          value={form.nameKana}
          onChange={handleChange}
        />
        <BasicsFormField
          label={t('editor.japanese_form.address_kana')}
          name="addressKana"
          value={form.addressKana}
          onChange={handleChange}
        />
        <BasicsFormField
          label={t('editor.japanese_form.birth_date')}
          name="birthDate"
          type="date"
          value={form.birthDate}
          onChange={handleChange}
        />
        <BasicsFormField
          label={t('editor.japanese_form.gender')}
          name="gender"
          value={form.gender}
          onChange={handleChange}
        />
        <div className="md:col-span-2">
          <BasicsFormField
            label={t('editor.japanese_form.contact_address')}
            name="contactAddress"
            value={form.contactAddress}
            onChange={handleChange}
          />
        </div>
        <BasicsFormField
          label={t('editor.japanese_form.contact_postal_code')}
          name="contactPostalCode"
          value={form.contactPostalCode}
          onChange={handleChange}
        />
        <BasicsFormField
          label={t('editor.japanese_form.contact_phone')}
          name="contactPhone"
          value={form.contactPhone}
          onChange={handleChange}
        />
        {(
          [
            ['motivation', t('editor.japanese_form.motivation')],
            ['requests', t('editor.japanese_form.requests')],
            ['selfPromotion', t('editor.japanese_form.self_promotion')],
          ] as const
        ).map(([name, label]) => (
          <div key={name} className="md:col-span-2">
            <BasicsFormTextArea
              label={label}
              name={name}
              value={form[name]}
              onChange={handleChange}
              rows={3}
            />
          </div>
        ))}
      </div>
    </fieldset>
  );
}
