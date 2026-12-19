// Validate with the native parser, but format the original tokens to avoid
// rounding large numbers, reordering numeric keys or dropping duplicate keys.
export function formatJson(source, { compact = false, spaces = 2 } = {}) {
  if (!source.trim()) throw new Error('empty');
  if (source.length > 2_000_000) throw new Error('large');
  JSON.parse(source);
  const tokens = source.match(/"(?:[^"\\]|\\[\s\S])*"|[^\s]/g);
  if (compact) return tokens.join('');
  const indent = ' '.repeat(spaces === 4 ? 4 : 2);
  let depth = 0;
  let result = '';
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const previous = tokens[i - 1];
    if (token === '{' || token === '[') {
      result += token;
      depth++;
      if (depth > 200) throw new Error('deep');
      if (tokens[i + 1] !== '}' && tokens[i + 1] !== ']') result += '\n' + indent.repeat(depth);
    } else if (token === '}' || token === ']') {
      depth--;
      if (previous !== '{' && previous !== '[') result += '\n' + indent.repeat(depth);
      result += token;
    } else if (token === ',') result += ',\n' + indent.repeat(depth);
    else if (token === ':') result += ': ';
    else result += token;
  }
  return result;
}
