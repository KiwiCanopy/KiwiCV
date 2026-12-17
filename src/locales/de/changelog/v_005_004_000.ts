import type { Translations } from '@/locales/en';

export const v_005_004_000: Translations['changelog']['entries']['v_005_004_000'] = {
  _highlights: {
    japanese_applications: {
      badge: 'Japan',
      content:
        'Stell die Sprache deines Lebenslaufs auf Japanisch, und KiwiCV bietet dir die zwei Dokumente an, die die meisten Arbeitgeber in Japan verlangen: Rirekisho und Shokumu Keirekisho, zusammen in einem PDF oder einzeln.',
      title: 'Bereit für Bewerbungen in Japan',
    },
  },
  chore_dependency_updates:
    'Wie immer sorgen einige kleinere Paket-Updates im Hintergrund dafür, dass die Technologie hinter KiwiCV so aktuell wie möglich bleibt.',
  feat_japanese_application_templates:
    'Drei neue Templates für Bewerbungen in Japan: Rirekisho, Shokumu Keirekisho oder beide als Set. Sie erscheinen im Design-Tab, sobald die Sprache deines Lebenslaufs Japanisch ist. Nutzt dein Lebenslauf noch das unveränderte Template Lunar, wenn du die Sprache auf Japanisch umstellst, wechselt er von selbst zum Set. Der Editor ergänzt die Felder, die diese Formulare verlangen, etwa deinen Namen in Kana, dein Geburtsdatum und deine Motivation. Was du dort einträgst, wird nie an die KI oder ein öffentliches GitHub-Repository gesendet.',
  fix_sections_after_template_change:
    'Wenn du von einem einspaltigen zu einem zweispaltigen Template wechselst, bleiben jetzt alle Abschnitte in deinem Lebenslauf, auch die, die du zwischendurch hinzugefügt hast.',
};
