import { utilityTools } from './utility-tools.js';
export const tools = [
  {
    slug: 'xml-beautifier',
    title: 'XML Beautifier',
    href: '/tools/xml-beautifier.html',
    description: {
      en: 'Format, validate and minify XML in your browser. Your XML stays on your device.',
      tr: 'XML içeriğini tarayıcında biçimlendir, doğrula ve sıkıştır. XML verin cihazında kalır.',
    },
  },
  {
    slug: 'json-beautifier',
    title: 'JSON Beautifier',
    href: '/tools/json-beautifier.html',
    description: {
      en: 'Format, validate and minify JSON in your browser. Your JSON stays on your device.',
      tr: 'JSON içeriğini tarayıcında biçimlendir, doğrula ve sıkıştır. JSON verin cihazında kalır.',
    },
  },
  {
    slug: 'cron-generator',
    title: 'Cron Generator',
    href: '/tools/cron-generator.html',
    description: {
      en: 'Build Unix and Spring cron expressions with presets, editable fields and next-run previews.',
      tr: 'Hazır örnekler, düzenlenebilir alanlar ve sonraki çalışma önizlemesiyle Unix/Spring cron ifadeleri oluşturun.',
    },
  },
  {
    slug: 'cron-interpreter',
    title: 'Cron Interpreter',
    href: '/tools/cron-interpreter.html',
    description: {
      en: 'Read Unix and Spring cron expressions in plain language and preview the next 5 runs.',
      tr: 'Unix ve Spring cron ifadelerini anlaşılır açıklamalarla yorumlayın, sonraki 5 çalışmayı görün.',
    },
  },
  ...utilityTools,
];
