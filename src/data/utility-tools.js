export const utilityTools = [
  { slug: 'timestamp-converter', title: 'Timestamp Converter', kind: 'timestamp', description: { tr: 'Unix saniye/milisaniye ve saat dilimi içeren ISO tarihleri arasında dönüşüm yapın.', en: 'Convert Unix seconds/milliseconds and ISO dates with explicit time zones.' } },
  { slug: 'sql-formatter', title: 'SQL Formatter', kind: 'sql', description: { tr: 'SQL, Oracle PL/SQL, PostgreSQL, MySQL ve T-SQL sorgularını biçimlendirin.', en: 'Format SQL, Oracle PL/SQL, PostgreSQL, MySQL and T-SQL queries.' } },
  { slug: 'json-yaml-converter', title: 'JSON ↔ YAML', kind: 'yaml', description: { tr: 'JSON ve YAML arasında tarayıcınızda dönüşüm yapın.', en: 'Convert JSON and YAML locally in your browser.' } },
  { slug: 'url-encoder-decoder', title: 'URL Encode / Decode', kind: 'url', description: { tr: 'URL bileşenlerini yüzde kodlamasıyla kodlayın veya çözün.', en: 'Percent-encode and decode URL components.' } },
  { slug: 'base64-encoder-decoder', title: 'Base64 Encode / Decode', kind: 'base64', description: { tr: 'UTF-8 metinleri standart veya URL-safe Base64 olarak kodlayın ve çözün.', en: 'Encode and decode UTF-8 text with standard or URL-safe Base64.' } },
  { slug: 'uuid-generator', title: 'UUID Generator', kind: 'uuid', description: { tr: 'Tarayıcınızın güvenli rastgele üreteciyle toplu UUID v4 oluşturun.', en: 'Generate UUID v4 values using your browser’s secure random generator.' } },
  { slug: 'fix-message-viewer', title: 'FIX Message Viewer', kind: 'fix', description: { tr: 'FIX tag=value alanlarını, yaygın etiket adlarını ve değer açıklamalarını inceleyin.', en: 'Inspect FIX tag=value fields with common tag names and value descriptions.' } },
].map(tool => ({ ...tool, href: `/tools/${tool.slug}.html` }));
