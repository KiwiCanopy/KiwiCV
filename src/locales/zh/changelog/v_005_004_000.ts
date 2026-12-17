import type { Translations } from '@/locales/en';

export const v_005_004_000: Translations['changelog']['entries']['v_005_004_000'] = {
  _highlights: {
    japanese_applications: {
      badge: '日本',
      content:
        '将简历语言设为日语，KiwiCV 就会提供日本多数雇主要求的两份文件：日式履历书和日式职务经历书，可以合并为一个 PDF，也可以分别制作。',
      title: '准备好在日本求职',
    },
  },
  chore_dependency_updates: '与往常一样，后台的一些微小包更新使 KiwiCV 背后的技术尽可能保持最新。',
  feat_japanese_application_templates:
    '新增三款面向日本求职的模板：日式履历书、日式职务经历书，以及包含两者的日式求职套装。简历语言为日语时，它们会出现在设计标签页中。如果你的简历仍在使用未修改的“露娜”模板，将语言切换为日语时会自动换成日式求职套装。编辑器会增加这些表格所需的字段，例如姓名假名、出生日期和求职动机。你在这里填写的内容绝不会发送给 AI，也不会发送到公开的 GitHub 仓库。',
  fix_sections_after_template_change:
    '从单栏模板切换到双栏模板时，简历现在会保留所有部分，包括你在此期间添加的部分。',
};
