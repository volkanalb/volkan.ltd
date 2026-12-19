import { analyzeCron, buildCron, cronPreset, fieldDefinitions } from '../lib/cron.js';

const root = document.getElementById('cron-tool');
const generator = root.dataset.mode === 'generator';
const form = document.getElementById('cron-form');
const dialect = document.getElementById('cron-dialect');
const timezone = document.getElementById('cron-timezone');
const expression = document.getElementById('cron-expression');
const result = document.getElementById('cron-result');
const status = document.getElementById('cron-status');
const lang = () => document.documentElement.lang === 'tr' ? 'tr' : 'en';
const messages = {
  empty: ['Önce bir cron ifadesi girin.', 'Enter a cron expression first.'],
  fields: ['Unix için 5, Spring için 6 alan gerekir. Seçtiğiniz biçimi kontrol edin.', 'Unix requires 5 fields; Spring requires 6. Check the selected format.'],
  syntax: ['Bu sözdizimi desteklenmiyor. *, /, aralıklar, listeler ve üç harfli ay/gün adlarını kullanın. L, W, # ve yıl alanı desteklenmez.', 'Unsupported syntax. Use *, /, ranges, lists and three-letter month/day names. L, W, # and year fields are not supported.'],
  timezone: ['Geçerli bir IANA saat dilimi girin; örneğin Europe/Istanbul veya UTC.', 'Enter a valid IANA time zone, such as Europe/Istanbul or UTC.'],
  length: ['Cron ifadesi en fazla 512 karakter olabilir.', 'Cron expressions are limited to 512 characters.'],
  invalid: ['Cron ifadesi geçersiz. Alan aralıklarını ve adım değerlerini kontrol edin.', 'Invalid cron expression. Check field ranges and step values.'],
};
function tell(tr, en, error = false) {
  status.textContent = lang() === 'tr' ? tr : en;
  status.classList.toggle('error', error);
}
function generate() {
  if (!generator) return;
  document.querySelector('[data-cron-field="second"]').hidden = dialect.value !== 'spring';
  expression.value = buildCron(Object.fromEntries(fieldDefinitions.map(field => [field.key, document.getElementById('cron-' + field.key).value])), dialect.value);
}
function run() {
  generate();
  result.hidden = true;
  status.textContent = '';
  try {
    const now = new Date();
    const analysis = analyzeCron(expression.value, { dialect: dialect.value, timezone: timezone.value.trim(), now });
    document.getElementById('cron-description-tr').textContent = analysis.description.tr;
    document.getElementById('cron-description-en').textContent = analysis.description.en;
    const fields = fieldDefinitions.filter(field => dialect.value === 'spring' || field.key !== 'second');
    const values = analysis.normalized.split(' ');
    const tokens = document.getElementById('cron-tokens');
    tokens.replaceChildren(...fields.map((field, i) => {
      const item = document.createElement('div');
      const value = document.createElement('code'); value.textContent = values[i];
      const label = document.createElement('span'); label.textContent = field[lang()];
      item.append(value, label); return item;
    }));
    const formatter = new Intl.DateTimeFormat(lang() === 'tr' ? 'tr-TR' : 'en-GB', {
      timeZone: timezone.value.trim(), dateStyle: 'medium', timeStyle: 'long', hourCycle: 'h23',
    });
    document.getElementById('cron-preview-time').textContent = (lang() === 'tr' ? 'Hesaplama başlangıcı: ' : 'Calculated from: ') + formatter.format(now) + ' · ' + timezone.value.trim();
    document.getElementById('cron-runs').replaceChildren(...analysis.dates.map(date => {
      const item = document.createElement('li');
      const time = document.createElement('time'); time.dateTime = date.toISOString(); time.textContent = formatter.format(date);
      item.append(time); return item;
    }));
    result.hidden = false;
    if (!analysis.dates.length) tell('Bu ifade için gelecekte bir çalışma zamanı bulunamadı.', 'No future run time was found for this expression.');
  } catch (error) { tell(...(messages[error.message] || messages.invalid), true); }
}
form.addEventListener('submit', event => { event.preventDefault(); run(); });
form.addEventListener('input', () => { result.hidden = true; status.textContent = ''; generate(); });
form.addEventListener('change', run);
document.querySelectorAll('[data-preset]').forEach(button => button.addEventListener('click', () => {
  const value = cronPreset(button.dataset.preset, dialect.value);
  if (generator) {
    const fields = fieldDefinitions.filter(field => dialect.value === 'spring' || field.key !== 'second');
    fields.forEach((field, i) => { document.getElementById('cron-' + field.key).value = value.split(' ')[i]; });
  } else expression.value = value;
  run();
}));
document.getElementById('cron-copy').addEventListener('click', async () => {
  generate();
  try { await navigator.clipboard.writeText(expression.value); tell('Cron ifadesi kopyalandı.', 'Cron expression copied.'); }
  catch { expression.focus(); expression.select(); tell('Seçili ifadeyi elle kopyalayabilirsiniz.', 'Copy the selected expression manually.'); }
});
new MutationObserver(run).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
run();
