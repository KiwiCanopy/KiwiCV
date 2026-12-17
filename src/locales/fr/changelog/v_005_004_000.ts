import type { Translations } from '@/locales/en';

export const v_005_004_000: Translations['changelog']['entries']['v_005_004_000'] = {
  _highlights: {
    japanese_applications: {
      badge: 'Japon',
      content:
        'Choisis le japonais comme langue de ton CV, et KiwiCV propose les deux documents que demandent la plupart des employeurs au Japon : le rirekisho et le shokumu keirekisho, réunis dans un seul PDF ou séparément.',
      title: 'Prêt à postuler au Japon',
    },
  },
  chore_dependency_updates:
    'Comme toujours, quelques mises à jour mineures de packages en arrière-plan permettent de garder la technologie derrière KiwiCV aussi à jour que possible.',
  feat_japanese_application_templates:
    "Trois nouveaux modèles pour postuler au Japon : rirekisho, shokumu keirekisho, ou les deux ensemble. Ils apparaissent dans l'onglet Design dès que la langue de ton CV est le japonais. Si ton CV utilise encore le modèle Lunar sans modification quand tu passes sa langue au japonais, il adopte tout seul le modèle « Candidature japonaise ». L'éditeur ajoute les champs que ces formulaires demandent, comme ton nom en kana, ta date de naissance et ta motivation. Ce que tu y saisis n'est jamais envoyé à l'IA ni à un dépôt GitHub public.",
  fix_sections_after_template_change:
    "Quand tu passes d'un modèle à une colonne à un modèle à deux colonnes, ton CV garde désormais toutes ses sections, y compris celles ajoutées entre-temps.",
};
