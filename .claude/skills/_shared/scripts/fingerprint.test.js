import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { fingerprintContent } from './fingerprint.js';

const same = (file, before, after) =>
  assert.equal(
    String(fingerprintContent(file, before)),
    String(fingerprintContent(file, after)),
  );
const differs = (file, before, after) =>
  assert.notEqual(
    String(fingerprintContent(file, before)),
    String(fingerprintContent(file, after)),
  );

describe('file fingerprints', () => {
  it('ignores comments in code and styles', () => {
    same('a.ts', 'const a = 1; // note\n', 'const a = 1;\n/* more */\n');
    same('a.css', '.a { color: red; }', '/* c */ .a { color: red; /* d */ }');
  });

  it('ignores layout Prettier changes', () => {
    same(
      'a.tsx',
      'const a = {\n  b: [1, 2,],\n};\n',
      'const a = { b: [1, 2] };',
    );
  });

  it('sees every change to code, strings and URLs', () => {
    differs('a.ts', 'const a = 1;', 'const a = 2;');
    differs('a.ts', "const a = 'x  y';", "const a = 'x y';");
    differs('a.ts', "const a = 'http://a.com';", "const a = 'http://b.com';");
    differs('a.ts', 'const a = `x // y`;', 'const a = `x // z`;');
    differs('a.css', '.a { color: red; }', '.a { color: blue; }');
  });

  it('keeps the text it is unsure about', () => {
    differs(
      'a.tsx',
      "<p>Don't // a</p>\nconst a = 1;",
      "<p>Don't // b</p>\nconst a = 1;",
    );
  });

  it('leaves other files raw', () => {
    differs('a.md', 'a  b', 'a b');
  });
});
