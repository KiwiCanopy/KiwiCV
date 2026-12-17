import { trimOnBlur } from '@/components/editor/BasicsForm/trimOnBlur';
import { Input } from '@/components/ui/Input';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/utils/cn';

interface GenderFieldProps {
  value: string;
  onChange: (value: string) => void;
}

/**
 * Free text with the two usual answers one tap away. Never a closed list: the
 * form leaves the answer open and voluntary, so a second tap clears it again.
 */
export function GenderField({ value, onChange }: GenderFieldProps) {
  const { t } = useTranslation();
  const handleChange = (event: { target: { value: string } }) => onChange(event.target.value);
  // Printed as is, so Japanese whatever language the app is in.
  const options = [
    { answer: '男', meaning: t('editor.japanese_form.gender_male') },
    { answer: '女', meaning: t('editor.japanese_form.gender_female') },
  ];

  return (
    <Input
      label={t('editor.japanese_form.gender')}
      name="gender"
      value={value}
      onChange={handleChange}
      onBlur={trimOnBlur(handleChange)}
      // A button must know a typed answer before the tap that presses it.
      liveUpdate
      className="pr-24"
      suffix={
        <span
          role="group"
          aria-label={t('editor.japanese_form.gender')}
          className="-mr-1.5 flex gap-1"
        >
          {options.map(({ answer, meaning }) => {
            const isSelected = value.trim() === answer;
            const name = meaning === answer ? answer : `${answer} (${meaning})`;
            return (
              <button
                key={answer}
                type="button"
                aria-pressed={isSelected}
                aria-label={name}
                title={name}
                onClick={() => onChange(isSelected ? '' : answer)}
                className={cn(
                  'focus-visible:ring-ring h-8 w-8 rounded-md border text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none',
                  isSelected
                    ? 'border-primary-strong bg-primary/10 text-foreground font-semibold'
                    : 'border-input bg-card text-muted-foreground hover:bg-hover-step hover:text-foreground',
                )}
              >
                {answer}
              </button>
            );
          })}
        </span>
      }
    />
  );
}
