import { test } from 'node:test';
import assert from 'node:assert/strict';
import { convertTimestamp, encodeBase64, decodeBase64, convertUrl, generateUuids, convertYaml, formatSql, parseFix } from '../src/lib/utility.js';

test('timestamps handle seconds, milliseconds, offsets and negative epochs', () => {
  assert.equal(convertTimestamp('1767225600').iso, '2026-01-01T00:00:00.000Z');
  assert.equal(convertTimestamp('1767225600000', 'milliseconds').seconds, 1767225600);
  assert.equal(convertTimestamp('2026-01-01T03:00:00+03:00').milliseconds, 1767225600000);
  assert.equal(convertTimestamp(' 2026-01-01T00:00:00Z ').seconds, 1767225600);
  assert.equal(convertTimestamp('-1', 'milliseconds').iso, '1969-12-31T23:59:59.999Z');
  for (const value of ['2026-02-30T00:00:00Z', '2026-01-01', '2026-01-01T00:00:00', '999999999999999999999']) assert.throws(() => convertTimestamp(value));
});

test('Base64 preserves UTF-8 text and supports URL-safe output', () => {
  const text = 'Türkçe: İı Şş Ğğ 🚀';
  assert.equal(decodeBase64(encodeBase64(text)), text);
  assert.equal(decodeBase64(encodeBase64(text, true), true), text);
  assert(!/[+/=]/.test(encodeBase64(text, true)));
  for (const value of ['!', 'a', '/w==', 'YQ=']) assert.throws(() => decodeBase64(value));
});

test('URL components round-trip Unicode, percent signs, delimiters and plus', () => {
  const text = 'a+b & soru=İstanbul?%';
  assert.equal(convertUrl(convertUrl(text, 'encode'), 'decode'), text);
  assert.equal(convertUrl('a+b', 'decode'), 'a+b');
  assert.throws(() => convertUrl('%ZZ', 'decode'));
});

test('UUID v4 generation validates batch size and generates distinct IDs', () => {
  const ids = generateUuids(100).split('\n');
  assert.equal(new Set(ids).size, 100);
  ids.forEach(id => assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/));
  for (const count of [0, -1, 1.5, 101]) assert.throws(() => generateUuids(count));
});

test('YAML conversion preserves large integers, nulls, booleans and Unicode', async () => {
  const yaml = await convertYaml('{"id":900719925474099312345,"name":"İstanbul","active":true,"extra":null}', 'json-yaml');
  const json = await convertYaml(yaml, 'yaml-json');
  assert.match(json, /900719925474099312345/);
  assert.equal(JSON.parse(json).name, 'İstanbul');
  assert.equal(JSON.parse(json).extra, null);
  for (const input of ['a: 1\na: 2', 'a: .inf', 'a: &a [*a]', '---\na: 1\n---\nb: 2']) await assert.rejects(convertYaml(input, 'yaml-json'));
  await assert.rejects(convertYaml('{"a":1,"a":2}', 'json-yaml'));
});

test('SQL formatter preserves literals across supported dialects', async () => {
  for (const dialect of ['sql', 'plsql', 'postgresql', 'mysql', 'tsql']) {
    const result = await formatSql("select id, name from customers where name = 'select from'", dialect);
    assert.match(result, /SELECT/); assert.match(result, /'select from'/);
  }
  await assert.rejects(formatSql('select *', 'unknown'));
});

test('FIX viewer preserves repeated fields, order, equals and unknown tags', () => {
  for (const separator of ['|', '\x01', '^A', '<SOH>', '\n']) {
    const fields = parseFix(['8=FIX.4.4', '35=D', '54=1', '55=EUR/USD', '99999=a=b', '58=<script>', '58='].join(separator));
    assert.equal(fields[1].name, 'MsgType'); assert.equal(fields[1].description, 'NewOrderSingle');
    assert.equal(fields[2].description, 'Buy'); assert.equal(fields[4].value, 'a=b');
    assert.equal(fields[5].value, '<script>'); assert.equal(fields[6].tag, '58');
  }
  assert.throws(() => parseFix('8=FIX.4.4|not-a-field'));
});
