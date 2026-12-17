import type { Translations } from '@/locales/en';

export const v_005_004_000: Translations['changelog']['entries']['v_005_004_000'] = {
  _highlights: {
    japanese_applications: {
      badge: 'Japan',
      content:
        'Zet de taal van je cv op Japans en KiwiCV biedt de twee documenten aan waar de meeste werkgevers in Japan om vragen: de rirekisho en de shokumu keirekisho, samen in één PDF of apart.',
      title: 'Klaar om te solliciteren in Japan',
    },
  },
  chore_dependency_updates:
    'Zoals altijd zorgen een paar kleine pakketupdates op de achtergrond ervoor dat de technologie achter KiwiCV zo up-to-date mogelijk blijft.',
  feat_japanese_application_templates:
    'Drie nieuwe sjablonen om in Japan te solliciteren: rirekisho, shokumu keirekisho of beide als set. Ze verschijnen in het tabblad Vormgeving zodra de taal van je cv Japans is. Gebruikt je cv nog het ongewijzigde sjabloon Lunar wanneer je de taal op Japans zet, dan schakelt het vanzelf over op de set. De editor voegt de velden toe waar deze formulieren om vragen, zoals je naam in kana, je geboortedatum en je motivatie. Wat je daar invult, wordt nooit naar de AI of een openbare GitHub-repository verzonden.',
  fix_sections_after_template_change:
    'Als je van een sjabloon met één kolom overstapt op een sjabloon met twee kolommen, blijven nu alle secties in je cv staan, ook de secties die je tussendoor hebt toegevoegd.',
};
