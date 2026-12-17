import type { Translations } from '@/locales/en';

export const v_005_004_000: Translations['changelog']['entries']['v_005_004_000'] = {
  _highlights: {
    japanese_applications: {
      badge: 'Japonia',
      content:
        'Ustaw japoński jako język CV, a KiwiCV zaproponuje dwa dokumenty, których oczekuje większość pracodawców w Japonii: rirekisho i shokumu keirekisho, razem w jednym pliku PDF lub osobno.',
      title: 'Wszystko gotowe do aplikowania w Japonii',
    },
  },
  chore_dependency_updates:
    'Jak zawsze, kilka drobnych aktualizacji pakietów w tle dba o to, aby technologia stojąca za KiwiCV była jak najbardziej aktualna.',
  feat_japanese_application_templates:
    'Trzy nowe szablony do aplikowania w Japonii: rirekisho, shokumu keirekisho lub oba w zestawie. Pojawiają się w zakładce Wygląd, gdy językiem CV jest japoński. Jeśli Twoje CV nadal używa niezmienionego szablonu Lunar, po zmianie języka na japoński samo przechodzi na zestaw. Edytor dodaje pola wymagane w tych formularzach, takie jak imię i nazwisko w kanie, data urodzenia i motywacja. To, co tam wpiszesz, nigdy nie jest wysyłane do AI ani do publicznego repozytorium GitHub.',
  fix_sections_after_template_change:
    'Po przejściu z szablonu jednokolumnowego na dwukolumnowy w CV zostają teraz wszystkie sekcje, także te dodane w międzyczasie.',
};
