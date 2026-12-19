export function checkInput(source, limit = 200_000) {
  if (!source.trim()) throw new Error('empty');
  if (source.length > limit) throw new Error('large');
}
export function convertTimestamp(source, unit = 'seconds') {
  checkInput(source, 100);
  source = source.trim();
  let date;
  if (/^-?\d+$/.test(source.trim())) {
    const input = BigInt(source.trim());
    const milliseconds = unit === 'milliseconds' ? input : input * 1000n;
    if (milliseconds < -8640000000000000n || milliseconds > 8640000000000000n) throw new Error('date');
    date = new Date(Number(milliseconds));
  } else {
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/i.test(source.trim())) throw new Error('date');
    date = new Date(source.trim());
    // Reject calendar rollovers such as February 30 that Date would normalize.
    const [year, month, day] = source.slice(0, 10).split('-').map(Number);
    const check = new Date(0); check.setUTCFullYear(year, month, 0);
    if (month < 1 || month > 12 || day < 1 || day > check.getUTCDate()) throw new Error('date');
  }
  if (!Number.isFinite(date.getTime())) throw new Error('date');
  return { iso: date.toISOString(), local: date.toString(), seconds: Math.floor(date.getTime() / 1000), milliseconds: date.getTime() };
}
export function encodeBase64(source, urlSafe = false) {
  const bytes = new TextEncoder().encode(source);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  const result = btoa(binary);
  return urlSafe ? result.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : result;
}
export function decodeBase64(source, urlSafe = false) {
  let value = source.replace(/\s/g, '');
  if (urlSafe) value = value.replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(value) || value.length % 4 === 1 || (value.includes('=') && value.length % 4 !== 0)) throw new Error('base64');
  try {
    const binary = atob(value);
    return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(binary, char => char.charCodeAt(0)));
  } catch { throw new Error('base64'); }
}
export function convertUrl(source, action) {
  try { return action === 'encode' ? encodeURIComponent(source) : decodeURIComponent(source); }
  catch { throw new Error('url'); }
}
export function generateUuids(count, random = () => crypto.randomUUID()) {
  if (!Number.isInteger(count) || count < 1 || count > 100) throw new Error('count');
  return Array.from({ length: count }, random).join('\n');
}
// Emit integer tokens directly so YAML's BigInt support does not lose precision.
export function losslessStringify(value, depth = 0, ancestors = new Set()) {
  if (depth > 100) throw new Error('depth');
  if (typeof value === 'bigint') return value.toString();
  if (typeof value === 'number' && !Number.isFinite(value)) throw new Error('nonjson');
  if (value === null || typeof value !== 'object') {
    const result = JSON.stringify(value);
    if (result === undefined) throw new Error('nonjson');
    return result;
  }
  if (ancestors.has(value)) throw new Error('cycle');
  ancestors.add(value);
  const indent = '  '.repeat(depth), childIndent = indent + '  ';
  let result;
  if (Array.isArray(value)) result = value.length ? '[\n' + value.map(item => childIndent + losslessStringify(item, depth + 1, ancestors)).join(',\n') + '\n' + indent + ']' : '[]';
  else {
    if (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) throw new Error('nonjson');
    const entries = Object.entries(value);
    result = entries.length ? '{\n' + entries.map(([key, item]) => childIndent + JSON.stringify(key) + ': ' + losslessStringify(item, depth + 1, ancestors)).join(',\n') + '\n' + indent + '}' : '{}';
  }
  ancestors.delete(value);
  return result;
}
export async function convertYaml(source, action) {
  checkInput(source);
  const YAML = await import('yaml');
  if (action === 'json-yaml') JSON.parse(source);
  const document = YAML.parseDocument(source, { intAsBigInt: true, uniqueKeys: true, version: '1.2' });
  if (document.errors.length || document.warnings.length) throw new Error('yaml');
  const value = document.toJS({ maxAliasCount: 30 });
  // Validate cycles, non-JSON scalar types and depth for either direction.
  const json = losslessStringify(value);
  return action === 'json-yaml' ? YAML.stringify(value, { indent: 2, lineWidth: 0 }) : json;
}
export async function formatSql(source, language, tabWidth = 2) {
  checkInput(source, 100_000);
  if (!['sql', 'plsql', 'postgresql', 'mysql', 'tsql'].includes(language)) throw new Error('sql');
  const { format } = await import('sql-formatter');
  return format(source, { language, tabWidth, keywordCase: 'upper' });
}
const tags = {
  1: 'Account', 6: 'AvgPx', 8: 'BeginString', 9: 'BodyLength', 10: 'CheckSum', 11: 'ClOrdID', 14: 'CumQty', 15: 'Currency',
  17: 'ExecID', 21: 'HandlInst', 22: 'SecurityIDSource', 31: 'LastPx', 32: 'LastQty', 34: 'MsgSeqNum', 35: 'MsgType',
  37: 'OrderID', 38: 'OrderQty', 39: 'OrdStatus', 40: 'OrdType', 41: 'OrigClOrdID', 44: 'Price', 48: 'SecurityID',
  49: 'SenderCompID', 50: 'SenderSubID', 52: 'SendingTime', 54: 'Side', 55: 'Symbol', 56: 'TargetCompID', 58: 'Text',
  59: 'TimeInForce', 60: 'TransactTime', 98: 'EncryptMethod', 108: 'HeartBtInt', 141: 'ResetSeqNumFlag', 150: 'ExecType',
  151: 'LeavesQty', 167: 'SecurityType', 262: 'MDReqID', 263: 'SubscriptionRequestType', 268: 'NoMDEntries', 269: 'MDEntryType', 270: 'MDEntryPx', 271: 'MDEntrySize',
};
const enums = {
  35: { '0': 'Heartbeat', '1': 'TestRequest', '2': 'ResendRequest', '3': 'Reject', '4': 'SequenceReset', '5': 'Logout', '8': 'ExecutionReport', '9': 'OrderCancelReject', A: 'Logon', D: 'NewOrderSingle', F: 'OrderCancelRequest', G: 'OrderCancelReplaceRequest', V: 'MarketDataRequest', W: 'MarketDataSnapshotFullRefresh', X: 'MarketDataIncrementalRefresh' },
  54: { '1': 'Buy', '2': 'Sell' },
  40: { '1': 'Market', '2': 'Limit', '3': 'Stop', '4': 'Stop limit' },
  59: { '0': 'Day', '1': 'Good till cancel', '3': 'Immediate or cancel', '4': 'Fill or kill', '6': 'Good till date' },
};
export function parseFix(source) {
  checkInput(source);
  const normalized = source.replace(/<SOH>|\^A/g, '\x01');
  const separator = normalized.includes('\x01') ? '\x01' : normalized.includes('|') ? '|' : '\n';
  const parts = normalized.split(separator).filter(part => part.trim());
  if (parts.length > 5000) throw new Error('large');
  return parts.map((part, index) => {
    const match = /^\s*(\d+)=(.*)$/s.exec(part.replace(/\r$/, ''));
    if (!match) throw new Error('fix');
    const tag = match[1], value = match[2];
    return { index: index + 1, tag, name: tags[tag] || '—', value, description: enums[tag]?.[value] || '—' };
  });
}
