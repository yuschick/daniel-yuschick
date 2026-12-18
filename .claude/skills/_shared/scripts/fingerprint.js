import { extname } from 'node:path';

/*
 ** What a file's hash is made of. Comments and layout (what Prettier changes)
 ** don't change what code does, so they aren't part of the hash: a comment-only
 ** or format-only edit leaves the gates and the review valid instead of
 ** sending the build around the loop again. Every other change does alter it.
 **
 ** The scanner is deliberately small. Where it can't be sure (an apostrophe in
 ** JSX text, a regex), it keeps the text, so the worst case is a hash that
 ** changes when it needn't, never one that stays the same when code changed.
 */

const SCRIPT_FILES = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs']);
const STYLE_FILES = new Set(['.css']);
const PUNCTUATION_GAPS = /\s*([{}()[\],;])\s*/g;
const TRAILING_COMMA = /,(?=[)\]}])/g;

/**
 * @param {string} source
 * @param {{ hasLineComments: boolean }} options
 * @returns {string}
 */
function stripComments(source, { hasLineComments }) {
  /** @type {{ text: string, isLiteral: boolean }[]} */
  const segments = [];
  let code = '';
  const flushCode = () => {
    if (code) segments.push({ text: code, isLiteral: false });
    code = '';
  };
  let index = 0;
  while (index < source.length) {
    const char = source[index];
    const next = source[index + 1];
    if (char === '/' && next === '*') {
      const end = source.indexOf('*/', index + 2);
      index = end === -1 ? source.length : end + 2;
      code += ' ';
    } else if (hasLineComments && char === '/' && next === '/') {
      const end = source.indexOf('\n', index);
      index = end === -1 ? source.length : end;
    } else if (char === '"' || char === "'" || char === '`') {
      // A quote or template runs to its closing mark; a lone apostrophe in
      // JSX text ends at the line, so it can't swallow code after it.
      let end = index + 1;
      while (end < source.length && source[end] !== char) {
        if (source[end] === '\\') end++;
        else if (char !== '`' && source[end] === '\n') break;
        end++;
      }
      flushCode();
      segments.push({
        text: source.slice(index, end + 1),
        isLiteral: true,
      });
      index = end + 1;
    } else {
      code += char;
      index++;
    }
  }
  flushCode();
  return segments
    .map(({ text, isLiteral }) =>
      isLiteral
        ? text
        : text
            .replace(/\s+/g, ' ')
            .replace(PUNCTUATION_GAPS, '$1')
            .replace(TRAILING_COMMA, ''),
    )
    .join('')
    .trim();
}

/**
 * @param {string} file The repo path, whose extension picks how it's read.
 * @param {Buffer | string} content
 * @returns {Buffer | string}
 */
export function fingerprintContent(file, content) {
  const extension = extname(file);
  const isScript = SCRIPT_FILES.has(extension);
  if (!isScript && !STYLE_FILES.has(extension)) return content;
  return stripComments(content.toString(), { hasLineComments: isScript });
}
