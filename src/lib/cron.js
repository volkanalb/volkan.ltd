import { Cron } from 'croner';
import cronstrue from 'cronstrue';
import 'cronstrue/locales/tr.js';

export const fieldDefinitions = [
  { key: 'second', tr: 'Saniye', en: 'Second', range: '0–59', value: '0' },
  { key: 'minute', tr: 'Dakika', en: 'Minute', range: '0–59', value: '*/5' },
  { key: 'hour', tr: 'Saat', en: 'Hour', range: '0–23', value: '*' },
  { key: 'day', tr: 'Ayın günü', en: 'Day of month', range: '1–31', value: '*' },
  { key: 'month', tr: 'Ay', en: 'Month', range: '1–12 / JAN–DEC', value: '*' },
  { key: 'weekday', tr: 'Haftanın günü', en: 'Day of week', range: '0–7 / SUN–SAT', value: '*' },
];
const macros = {
  '@yearly': '0 0 1 1 *', '@annually': '0 0 1 1 *', '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0', '@daily': '0 0 * * *', '@midnight': '0 0 * * *', '@hourly': '0 * * * *',
};
export function normalizeCron(expression, dialect) {
  if (!['unix', 'spring'].includes(dialect)) throw new Error('dialect');
  if (expression.length > 512) throw new Error('length');
  let value = expression.trim().toUpperCase();
  if (!value) throw new Error('empty');
  const macro = macros[value.toLowerCase()];
  if (macro) value = (dialect === 'spring' ? '0 ' : '') + macro;
  const fields = value.split(/\s+/);
  if (fields.length !== (dialect === 'spring' ? 6 : 5)) throw new Error('fields');
  const offset = dialect === 'spring' ? 1 : 0;
  const atom = '(?:\\*|\\d+|[A-Z]{3})(?:-(?:\\d+|[A-Z]{3}))?(?:/\\d+)?';
  const syntax = new RegExp('^' + atom + '(?:,' + atom + ')*$');
  fields.forEach((field, i) => {
    if (field === '?' && dialect === 'spring' && [2 + offset, 4 + offset].includes(i)) fields[i] = '*';
    else if (!syntax.test(field)) throw new Error('syntax');
  });
  return fields.join(' ');
}
export function analyzeCron(expression, { dialect = 'unix', timezone = 'Europe/Istanbul', now = new Date(), count = 5 } = {}) {
  const normalized = normalizeCron(expression, dialect);
  try { new Intl.DateTimeFormat('en', { timeZone: timezone }); } catch { throw new Error('timezone'); }
  let job;
  try {
    job = new Cron(normalized, { paused: true, timezone, domAndDow: dialect === 'spring' });
    const dates = job.nextRuns(Math.min(Math.max(count, 1), 10), now);
    const description = locale => {
      const options = { locale, use24HourTimeFormat: true, dayOfWeekStartIndexZero: true,
        logicalAndDayFields: dialect === 'spring', throwExceptionOnParseError: true };
      const fields = normalized.split(' ');
      if (dialect === 'unix' && fields[2] !== '*' && fields[4] !== '*') {
        const byDate = [...fields]; byDate[4] = '*';
        const byWeekday = [...fields]; byWeekday[2] = '*';
        return cronstrue.toString(byDate.join(' '), options) + (locale === 'tr' ? ' VEYA ' : ' OR ') + cronstrue.toString(byWeekday.join(' '), options);
      }
      return cronstrue.toString(normalized, options);
    };
    return { normalized, dates, description: { tr: description('tr'), en: description('en') } };
  } finally { job?.stop(); }
}
export function buildCron(fields, dialect) {
  return fieldDefinitions.filter(field => dialect === 'spring' || field.key !== 'second')
    .map(field => String(fields[field.key] ?? field.value).trim()).join(' ');
}
export function cronPreset(name, dialect) {
  const presets = {
    minute: '*/5 * * * *', hourly: '0 * * * *', daily: '0 9 * * *',
    weekdays: '0 9 * * MON-FRI', weekly: '0 9 * * MON', monthly: '0 9 1 * *',
  };
  return (dialect === 'spring' ? '0 ' : '') + (presets[name] || presets.minute);
}
