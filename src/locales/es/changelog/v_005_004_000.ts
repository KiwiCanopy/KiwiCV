import type { Translations } from '@/locales/en';

export const v_005_004_000: Translations['changelog']['entries']['v_005_004_000'] = {
  _highlights: {
    japanese_applications: {
      badge: 'Japón',
      content:
        'Elige el japonés como idioma de tu currículum y KiwiCV ofrece los dos documentos que pide la mayoría de las empresas en Japón: el rirekisho y el shokumu keirekisho, juntos en un solo PDF o por separado.',
      title: 'Todo listo para tu candidatura en Japón',
    },
  },
  chore_dependency_updates:
    'Como siempre, algunas actualizaciones menores de paquetes en segundo plano mantienen la tecnología de KiwiCV lo más actualizada posible.',
  feat_japanese_application_templates:
    'Tres plantillas nuevas para candidaturas en Japón: rirekisho, shokumu keirekisho o ambos juntos. Aparecen en la pestaña Diseño cuando el idioma de tu currículum es el japonés. Si tu currículum aún usa la plantilla Lunar sin cambios cuando pasas el idioma a japonés, cambia solo a «Candidatura japonesa». El editor añade los campos que piden estos formularios, como tu nombre en kana, tu fecha de nacimiento y tu motivación. Lo que escribes ahí nunca se envía a la IA ni a un repositorio público de GitHub.',
  fix_sections_after_template_change:
    'Al pasar de una plantilla de una columna a una de dos, tu currículum conserva ahora todas las secciones, también las que añadiste entretanto.',
};
