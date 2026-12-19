import { formatJson } from './json-format.js';

const input = document.getElementById('json-input');
const output = document.getElementById('json-output');
const status = document.getElementById('json-status');
function message(tr, en, error = false) {
  status.textContent = document.documentElement.lang === 'tr' ? tr : en;
  status.classList.toggle('error', error);
}
function run(mode) {
  output.value = '';
  try {
    const formatted = formatJson(input.value, {
      compact: mode === 'minify',
      spaces: Number(document.getElementById('json-indent').value),
    });
    if (mode === 'validate') message('JSON geçerli.', 'JSON is valid.');
    else { output.value = formatted; message('JSON hazır.', 'JSON is ready.'); }
  } catch (error) {
    const errors = {
      empty: ['Önce JSON içeriği girin.', 'Enter JSON first.'],
      large: ['En fazla 2 milyon karakter işlenebilir.', 'Input is limited to 2 million characters.'],
      deep: ['JSON iç içe geçme sınırını aşıyor (200).', 'JSON exceeds the nesting limit (200).'],
    };
    message(...(errors[error.message] || ['JSON geçersiz. Çift tırnakları, virgülleri ve parantezleri kontrol edin.', 'Invalid JSON. Check double quotes, commas and brackets.']), true);
  }
}
['format', 'minify', 'validate'].forEach(mode => document.getElementById(mode + '-json').addEventListener('click', () => run(mode)));
input.addEventListener('input', () => { output.value = ''; status.textContent = ''; });
document.getElementById('sample-json').addEventListener('click', () => {
  input.value = '{"name":"Volkan Albayrak","role":"Murex Expert","skills":["Murex","Java & Spring Boot"],"since":2012,"active":true,"note":null}';
  run('format');
});
document.getElementById('clear-json').addEventListener('click', () => {
  input.value = ''; output.value = ''; status.textContent = ''; input.focus();
});
document.getElementById('copy-json').addEventListener('click', async () => {
  if (!output.value) { message('Önce bir sonuç oluşturun.', 'Generate output first.', true); return; }
  try { await navigator.clipboard.writeText(output.value); message('Sonuç kopyalandı.', 'Output copied.'); }
  catch {
    output.focus(); output.select();
    message('Otomatik kopyalama kullanılamıyor. Seçili metni kopyalayabilirsiniz.', 'Clipboard unavailable. Copy the selected text manually.', true);
  }
});
document.getElementById('download-json').addEventListener('click', () => {
  if (!output.value) { message('Önce bir sonuç oluşturun.', 'Generate output first.', true); return; }
  const url = URL.createObjectURL(new Blob([output.value], { type: 'application/json;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = 'formatted.json'; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
