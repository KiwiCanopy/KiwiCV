import type { Translations } from '@/locales/en';

export const v_005_004_000: Translations['changelog']['entries']['v_005_004_000'] = {
  _highlights: {
    japanese_applications: {
      badge: 'Giappone',
      content:
        'Imposta il giapponese come lingua del curriculum e KiwiCV propone i due documenti richiesti dalla maggior parte dei datori di lavoro in Giappone: il rirekisho e lo shokumu keirekisho, insieme in un unico PDF o uno alla volta.',
      title: 'Tutto pronto per candidarti in Giappone',
    },
  },
  chore_dependency_updates:
    'Come sempre, alcuni aggiornamenti minori dei pacchetti in background mantengono la tecnologia alla base di KiwiCV il più aggiornata possibile.',
  feat_japanese_application_templates:
    "Tre nuovi modelli per candidarti in Giappone: rirekisho, shokumu keirekisho o entrambi insieme. Compaiono nella scheda Design quando la lingua del curriculum è il giapponese. Se il tuo curriculum usa ancora il modello Lunar senza modifiche quando imposti la lingua su giapponese, passa da solo a «Candidatura giapponese». L'editor aggiunge i campi richiesti da questi moduli, come il nome in kana, la data di nascita e la motivazione. Ciò che inserisci lì non viene mai inviato all'IA né a un repository GitHub pubblico.",
  fix_sections_after_template_change:
    'Quando passi da un modello a una colonna a uno a due colonne, il tuo curriculum ora mantiene tutte le sezioni, comprese quelle aggiunte nel frattempo.',
};
