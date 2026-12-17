import type { Translations } from '@/locales/en';

export const v_005_004_000: Translations['changelog']['entries']['v_005_004_000'] = {
  _highlights: {
    japanese_applications: {
      badge: 'Japan',
      content:
        'Ställ in japanska som CV-språk, så erbjuder KiwiCV de två dokument som de flesta arbetsgivare i Japan ber om: rirekisho och shokumu keirekisho, tillsammans i en PDF eller var för sig.',
      title: 'Redo att söka jobb i Japan',
    },
  },
  chore_dependency_updates:
    'Som alltid håller några mindre paketuppdateringar i bakgrunden tekniken bakom KiwiCV så uppdaterad som möjligt.',
  feat_japanese_application_templates:
    'Tre nya mallar för jobbansökningar i Japan: rirekisho, shokumu keirekisho eller båda tillsammans. De visas i designfliken när ditt CV-språk är japanska. Om ditt CV fortfarande har mallen Lunar oförändrad när du byter språk till japanska, går det av sig självt över till ”Japansk ansökan”. Redigeraren lägger till fälten som formulären kräver, till exempel ditt namn i kana, födelsedatum och motivation. Det du skriver där skickas aldrig till AI:n eller till ett offentligt GitHub-arkiv.',
  fix_sections_after_template_change:
    'När du byter från en mall med en kolumn till en med två behåller ditt CV nu alla avsnitt, även de som du har lagt till däremellan.',
};
