import type { Translations } from '@/locales/en';

export const v_005_004_000: Translations['changelog']['entries']['v_005_004_000'] = {
  _highlights: {
    japanese_applications: {
      badge: 'Japonya',
      content:
        "Özgeçmişinin dilini Japonca yap; KiwiCV, Japonya'daki çoğu işverenin istediği iki belgeyi sunsun: rirekisho ve shokumu keirekisho, tek bir PDF'te birlikte ya da ayrı ayrı.",
      title: "Japonya'da başvuruya hazır",
    },
  },
  chore_dependency_updates:
    "Her zaman olduğu gibi, arka plandaki birkaç küçük paket güncellemesi KiwiCV'ın arkasındaki teknolojiyi olabildiğince güncel tutar.",
  feat_japanese_application_templates:
    "Japonya'daki başvurular için üç yeni şablon: rirekisho, shokumu keirekisho ya da ikisi bir set olarak. Özgeçmişinin dili Japonca olduğunda Tasarım sekmesinde görünürler. Özgeçmişin hâlâ değiştirilmemiş Lunar şablonunu kullanıyorsa, dilini Japoncaya çevirdiğinde kendiliğinden sete geçer. Düzenleyici, kana ile ad soyad, doğum tarihi ve motivasyon gibi bu formların istediği alanları ekler. Oraya yazdıkların asla yapay zekaya veya herkese açık bir GitHub deposuna gönderilmez.",
  fix_sections_after_template_change:
    'Tek sütunlu bir şablondan iki sütunlu bir şablona geçtiğinde özgeçmişindeki tüm bölümler artık korunur; arada eklediklerin de dahil.',
};
