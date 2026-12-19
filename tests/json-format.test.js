import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatJson } from '../public/scripts/json-format.js';

test('formats nested values, empty containers, strings and primitives', () => {
  // Use JSON.stringify to construct escaped strings unambiguously.
  const input = JSON.stringify({ a: [{}, [], true, false, null, 1.25], text: 'a, b: "ok"' });
  assert.equal(formatJson(input), JSON.stringify(JSON.parse(input), null, 2));
  assert.equal(formatJson(input, { spaces: 4 }), JSON.stringify(JSON.parse(input), null, 4));
  for (const value of ['null', 'false', '123', '"hello"', '[]', '{}']) assert.equal(formatJson(value), value);
});

test('preserves large numbers, original numeric notation, order and repeated keys', () => {
  const input = '{ "10": 900719925474099312345, "2": 1.2300e+40, "10": -0 }';
  const compact = '{"10":900719925474099312345,"2":1.2300e+40,"10":-0}';
  assert.equal(formatJson(input, { compact: true }), compact);
  assert.equal(formatJson(formatJson(input), { compact: true }), compact);
});

test('preserves whitespace and escapes inside strings', () => {
  const input = '{ "text": " hello  world ", "escape": "a\\nb\\t\\\"c\\\\" }';
  assert.equal(formatJson(input, { compact: true }), '{"text":" hello  world ","escape":"a\\nb\\t\\\"c\\\\"}');
});

test('rejects malformed, empty, oversized and excessively nested inputs', () => {
  for (const input of ['{"a":}', '{"a":1,}', 'undefined', '{a:1}', '[1 2]']) assert.throws(() => formatJson(input));
  assert.throws(() => formatJson(' '), /empty/);
  assert.throws(() => formatJson(' '.repeat(2_000_001)), /empty/);
  assert.throws(() => formatJson('"' + 'x'.repeat(2_000_000) + '"'), /large/);
  assert.throws(() => formatJson('['.repeat(201) + '0' + ']'.repeat(201)), /deep/);
});
