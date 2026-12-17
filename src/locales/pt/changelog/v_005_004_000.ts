import type { Translations } from '@/locales/en';

export const v_005_004_000: Translations['changelog']['entries']['v_005_004_000'] = {
  _highlights: {
    japanese_applications: {
      badge: 'Japão',
      content:
        'Define o japonês como idioma do currículo e o KiwiCV oferece os dois documentos que a maioria das entidades empregadoras no Japão pede: o rirekisho e o shokumu keirekisho, juntos num único PDF ou um de cada vez.',
      title: 'Tudo pronto para te candidatares no Japão',
    },
  },
  chore_dependency_updates:
    'Como sempre, algumas pequenas atualizações de pacotes em segundo plano mantêm a tecnologia por trás do KiwiCV o mais atualizada possível.',
  feat_japanese_application_templates:
    'Três novos modelos para candidaturas no Japão: rirekisho, shokumu keirekisho ou ambos em conjunto. Aparecem no separador Design quando o idioma do currículo é o japonês. Se o teu currículo ainda usa o modelo Lunar sem alterações quando mudas o idioma para japonês, passa sozinho para «Candidatura japonesa». O editor acrescenta os campos que estes formulários pedem, como o teu nome em kana, a data de nascimento e a motivação. O que escreves aí nunca é enviado à IA nem a um repositório público do GitHub.',
  fix_sections_after_template_change:
    'Ao passar de um modelo de uma coluna para um de duas, o teu currículo mantém agora todas as secções, incluindo as que adicionaste entretanto.',
};
