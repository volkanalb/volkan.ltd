(() => {
  'use strict';
  const input = document.getElementById('xml-input');
  const output = document.getElementById('xml-output');
  const status = document.getElementById('xml-status');
  const serializer = new XMLSerializer();
  const message = (tr, en, error = false) => {
    status.textContent = document.documentElement.lang === 'tr' ? tr : en;
    status.classList.toggle('error', error);
  };
  function parseXml(source) {
    if (!source.trim()) throw new Error('empty');
    if (source.length > 2_000_000) throw new Error('large');
    if (/<!DOCTYPE\s/i.test(source)) throw new Error('dtd');
    const doc = new DOMParser().parseFromString(source, 'application/xml');
    const errorNamespaces = ['http://www.mozilla.org/newlayout/xml/parsererror.xml', 'http://www.w3.org/1999/xhtml'];
    if (errorNamespaces.some(ns => doc.getElementsByTagNameNS(ns, 'parsererror').length)) throw new Error('invalid');
    return doc;
  }
  // Keep meaningful text, CDATA and explicitly preserved whitespace unchanged.
  function render(node, depth, indent, compact) {
    if (depth > 200) throw new Error('deep');
    if (node.nodeType !== 1) return serializer.serializeToString(node);
    const children = [...node.childNodes];
    if (node.getAttributeNS('http://www.w3.org/XML/1998/namespace', 'space') === 'preserve' || children.some(n => n.nodeType === 4 || n.nodeType === 3 && n.nodeValue.trim())) return serializer.serializeToString(node);
    const significant = children.filter(n => n.nodeType !== 3 || n.nodeValue.trim());
    const shell = node.cloneNode(false);
    const serializedShell = serializer.serializeToString(shell);
    if (!significant.length) return children.length ? serializer.serializeToString(node) : serializedShell;
    // Derive the opening tag from a shallow clone, without splitting attribute values.
    const opening = serializedShell.replace(/\s*\/>$/, '>');
    const closing = '</' + node.nodeName + '>';
    if (compact) return opening + significant.map(n => render(n, depth + 1, indent, true)).join('') + closing;
    return opening + '\n' + significant.map(n => indent.repeat(depth + 1) + render(n, depth + 1, indent, false)).join('\n') + '\n' + indent.repeat(depth) + closing;
  }
  function run(mode) {
    output.value = '';
    try {
      const doc = parseXml(input.value);
      if (mode === 'validate') { message('XML geçerli.', 'XML is valid.'); return; }
      const declaration = input.value.match(/^\uFEFF?\s*(<\?xml\s[^?]*\?>)/)?.[1];
      const compact = mode === 'minify';
      const indent = ' '.repeat(Number(document.getElementById('xml-indent').value));
      const body = [...doc.childNodes].map(n => render(n, 0, indent, compact)).join(compact ? '' : '\n');
      output.value = (declaration ? declaration + (compact ? '' : '\n') : '') + body;
      message('XML hazır.', 'XML is ready.');
    } catch (error) {
      const errors = {
        empty: ['Önce XML içeriği girin.', 'Enter XML first.'],
        large: ['En fazla 2 milyon karakter işlenebilir.', 'Input is limited to 2 million characters.'],
        dtd: ['DTD / DOCTYPE desteklenmiyor.', 'DTD / DOCTYPE is not supported.'],
        deep: ['XML iç içe geçme sınırını aşıyor (200).', 'XML exceeds the nesting limit (200).'],
        invalid: ['XML geçersiz. Etiketleri, öznitelikleri ve kaçış karakterlerini kontrol edin.', 'Invalid XML. Check tags, attributes and escaped characters.']
      };
      message(...(errors[error.message] || errors.invalid), true);
    }
  }
  ['format', 'minify', 'validate'].forEach(mode => document.getElementById(mode + '-xml').addEventListener('click', () => run(mode)));
  input.addEventListener('input', () => { output.value = ''; status.textContent = ''; });
  document.getElementById('sample-xml').addEventListener('click', () => {
    input.value = '<?xml version="1.0" encoding="UTF-8"?>\n<portfolio><person name="Volkan Albayrak"><role>Murex Expert</role><skills><skill>Murex</skill><skill>Java &amp; Spring Boot</skill></skills></person></portfolio>';
    run('format');
  });
  document.getElementById('clear-xml').addEventListener('click', () => { input.value = ''; output.value = ''; status.textContent = ''; input.focus(); });
  document.getElementById('copy-xml').addEventListener('click', async () => {
    if (!output.value) { message('Önce bir sonuç oluşturun.', 'Generate output first.', true); return; }
    try { await navigator.clipboard.writeText(output.value); message('Sonuç kopyalandı.', 'Output copied.'); }
    catch { output.focus(); output.select(); message('Otomatik kopyalama kullanılamıyor. Seçili metni kopyalayabilirsiniz.', 'Clipboard unavailable. Copy the selected text manually.', true); }
  });
  document.getElementById('download-xml').addEventListener('click', () => {
    if (!output.value) { message('Önce bir sonuç oluşturun.', 'Generate output first.', true); return; }
    // Downloads are UTF-8, so make the declaration match the actual bytes.
    const xml = output.value.replace(/^(\s*<\?xml\s[^?]*encoding\s*=\s*)(["'])[^"']*\2/i, '$1"UTF-8"');
    const url = URL.createObjectURL(new Blob([xml], {type: 'application/xml;charset=utf-8'}));
    const link = document.createElement('a'); link.href = url; link.download = 'formatted.xml'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
