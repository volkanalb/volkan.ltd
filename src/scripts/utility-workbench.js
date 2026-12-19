import { checkInput, convertTimestamp, encodeBase64, decodeBase64, convertUrl, generateUuids, convertYaml, formatSql, parseFix } from '../lib/utility.js';

const root = document.getElementById('utility-tool');
const kind = root.dataset.kind;
const input = document.getElementById('utility-input');
const output = document.getElementById('utility-output');
const action = document.getElementById('utility-action');
const status = document.getElementById('utility-status');
const runButton = document.getElementById('utility-run');
let revision = 0;
const tr = () => document.documentElement.lang === 'tr';
const errors = {
  empty: ['Önce girdi ekleyin.', 'Enter input first.'], large: ['Girdi boyutu sınırını aşıyor (metin: 200 bin, SQL: 100 bin karakter).', 'Input exceeds the size limit (text: 200k, SQL: 100k characters).'],
  date: ['Geçerli Unix zamanı veya saat dilimi içeren ISO 8601 tarihi girin.', 'Enter a valid Unix timestamp or ISO 8601 date with a time-zone offset.'],
  base64: ['Geçersiz Base64 veya UTF-8 metin olmayan içerik.', 'Invalid Base64 or content that is not UTF-8 text.'],
  url: ['Geçersiz yüzde kodlaması veya Unicode metin.', 'Invalid percent encoding or Unicode text.'],
  count: ['Adet 1 ile 100 arasında bir tam sayı olmalıdır.', 'Count must be an integer between 1 and 100.'],
  yaml: ['YAML/JSON geçersiz; tekrar eden anahtarları, etiketleri ve sözdizimini kontrol edin.', 'Invalid YAML/JSON. Check duplicate keys, tags and syntax.'],
  cycle: ['Döngüsel YAML referansları JSON’a çevrilemez.', 'Cyclic YAML aliases cannot be converted to JSON.'],
  depth: ['En fazla 100 iç içe seviye desteklenir.', 'Nesting is limited to 100 levels.'],
  nonjson: ['Bu YAML değeri JSON ile temsil edilemiyor (ör. sonsuz sayı).', 'This YAML value cannot be represented in JSON (for example infinity).'],
  fix: ['Her alan sayısal tag=value biçiminde olmalıdır.', 'Every field must use the numeric tag=value format.'],
};
function message(turkish, english, error = false) {
  status.textContent = tr() ? turkish : english;
  status.classList.toggle('error', error);
}
function invalidate() {
  revision++;
  output.value = ''; status.textContent = '';
  document.getElementById('fix-table-wrap')?.setAttribute('hidden', '');
}
function localizeOptions() {
  document.querySelectorAll('option[data-tr]').forEach(option => { option.textContent = tr() ? option.dataset.tr : option.dataset.en; });
}
function fillFixTable(fields) {
  const body = document.getElementById('fix-table-body');
  body.replaceChildren(...fields.map(field => {
    const row = document.createElement('tr');
    [field.index, field.tag, field.name, field.value, field.description].forEach(value => {
      const cell = document.createElement('td'); cell.textContent = String(value); row.append(cell);
    });
    return row;
  }));
  document.getElementById('fix-table-wrap').hidden = false;
}
async function run() {
  invalidate();
  const current = revision;
  const source = input?.value || '';
  const operation = action.value;
  runButton.disabled = true;
  try {
    if (['url', 'base64'].includes(kind)) {
      if (!source.length) throw new Error('empty');
      if (source.length > 200_000) throw new Error('large');
    } else if (kind !== 'uuid') checkInput(source, kind === 'sql' ? 100_000 : 200_000);
    let result;
    if (kind === 'timestamp') {
      const value = convertTimestamp(source, document.getElementById('timestamp-unit').value);
      result = `UTC (ISO 8601): ${value.iso}\n${tr() ? 'Cihaz saat dilimi' : 'Device time zone'}: ${value.local}\nUnix (${tr() ? 'saniye' : 'seconds'}): ${value.seconds}\nUnix (${tr() ? 'milisaniye' : 'milliseconds'}): ${value.milliseconds}`;
    } else if (kind === 'sql') result = await formatSql(source, document.getElementById('sql-language').value);
    else if (kind === 'yaml') result = await convertYaml(source, operation);
    else if (kind === 'url') result = convertUrl(source, operation);
    else if (kind === 'base64') {
      const urlSafe = document.getElementById('base64-variant').value === 'url';
      result = operation === 'encode' ? encodeBase64(source, urlSafe) : decodeBase64(source, urlSafe);
    } else if (kind === 'uuid') result = generateUuids(Number(document.getElementById('uuid-count').value));
    else if (kind === 'fix') {
      const fields = parseFix(source);
      result = fields.map(field => `${field.tag} (${field.name}) = ${field.value}${field.description !== '—' ? ' · ' + field.description : ''}`).join('\n');
      fillFixTable(fields);
    }
    if (current !== revision) return;
    output.value = result;
    message('Sonuç hazır.', 'Output is ready.');
  } catch (error) {
    if (current !== revision) return;
    const fallback = kind === 'sql' ? ['SQL biçimlendirilemedi. Seçili lehçeyi ve sorguyu kontrol edin.', 'Could not format SQL. Check the selected dialect and query.'] : ['Girdi işlenemedi. Biçimi ve seçtiğiniz işlemi kontrol edin.', 'Could not process input. Check the format and selected operation.'];
    message(...(errors[error.message] || fallback), true);
  } finally { runButton.disabled = false; }
}
document.getElementById('utility-form').addEventListener('submit', event => { event.preventDefault(); run(); });
input?.addEventListener('input', invalidate);
document.querySelectorAll('.utility-options select, .utility-options input').forEach(element => element.addEventListener('change', invalidate));
document.getElementById('utility-now')?.addEventListener('click', () => { input.value = new Date().toISOString(); run(); });
document.getElementById('utility-sample').addEventListener('click', () => {
  const samples = {
    timestamp: '2026-01-01T03:00:00+03:00', sql: "select id, name from customers where active = 1 order by name;",
    yaml: action.value === 'yaml-json' ? 'name: Volkan\nskills:\n  - Murex\n  - Java\nactive: true\n' : '{"name":"Volkan","skills":["Murex","Java"],"active":true}',
    url: action.value === 'decode' ? 'Merhaba%20d%C3%BCnya%21' : 'Merhaba dünya!',
    base64: action.value === 'decode' ? 'TWVyaGFiYSBkw7xueWEh' : 'Merhaba dünya!',
    fix: '8=FIX.4.4|35=D|49=CLIENT|56=BROKER|34=1|52=20260101-09:00:00.000|11=EXAMPLE-1|55=EUR/USD|54=1|38=1000|40=2|44=1.10|59=0|',
  };
  if (input) input.value = samples[kind];
  run();
});
document.getElementById('utility-clear').addEventListener('click', () => { invalidate(); if (input) { input.value = ''; input.focus(); } });
document.getElementById('utility-copy').addEventListener('click', async () => {
  if (!output.value) { message('Önce bir sonuç oluşturun.', 'Generate output first.', true); return; }
  try { await navigator.clipboard.writeText(output.value); message('Sonuç kopyalandı.', 'Output copied.'); }
  catch { output.focus(); output.select(); message('Seçili metni elle kopyalayabilirsiniz.', 'Copy the selected text manually.'); }
});
document.getElementById('utility-download').addEventListener('click', () => {
  if (!output.value) { message('Önce bir sonuç oluşturun.', 'Generate output first.', true); return; }
  const extension = kind === 'sql' ? 'sql' : kind === 'yaml' ? (action.value === 'yaml-json' ? 'json' : 'yaml') : 'txt';
  const url = URL.createObjectURL(new Blob([output.value], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = `${kind}-output.${extension}`; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
new MutationObserver(localizeOptions).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
localizeOptions();
