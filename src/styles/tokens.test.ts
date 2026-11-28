import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../lib/scannability.ts';

const css = fs.readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');

const tokens = new Map<string, string>();
for (const match of css.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
  // Primera declaración gana (la de :root); los cortes solo redefinen --gutter.
  if (!tokens.has(match[1])) tokens.set(match[1], match[2].trim());
}

function resolve(name: string, seen = new Set<string>()): string {
  if (seen.has(name)) throw new Error(`Referencia circular en --${name}`);
  seen.add(name);
  const value = tokens.get(name);
  if (value === undefined) throw new Error(`Falta el token --${name}`);
  const ref = /^var\(--([\w-]+)\)$/.exec(value);
  return ref ? resolve(ref[1], seen) : value;
}

const TEXT_PAIRS: [string, string][] = [
  ['fg', 'background'],
  ['fg', 'surface'],
  ['fg', 'canvas'],
  ['fg-muted', 'background'],
  ['fg-muted', 'surface'],
  ['primary-fg', 'primary'],
  ['primary-fg', 'primary-hover'],
  ['primary', 'background'],
  ['primary', 'canvas'],
  ['destructive', 'background'],
  ['destructive', 'canvas'],
  ['warning', 'canvas'],
  ['success', 'canvas'],
  ['footer-fg', 'footer-bg'],
  ['footer-muted', 'footer-bg'],
];

const NON_TEXT_PAIRS: [string, string][] = [
  ['border-strong', 'background'],
  ['border-strong', 'surface'],
  ['border-strong', 'canvas'],
  ['focus', 'background'],
  ['focus', 'surface'],
  ['focus', 'canvas'],
  ['focus-on-dark', 'footer-bg'],
];

describe('contraste de tokens', () => {
  for (const [fg, bg] of TEXT_PAIRS) {
    it(`texto --${fg} sobre --${bg} llega a 4.5:1`, () => {
      expect(contrastRatio(resolve(fg), resolve(bg))).toBeGreaterThanOrEqual(4.5);
    });
  }

  for (const [fg, bg] of NON_TEXT_PAIRS) {
    it(`borde o foco --${fg} sobre --${bg} llega a 3:1`, () => {
      expect(contrastRatio(resolve(fg), resolve(bg))).toBeGreaterThanOrEqual(3);
    });
  }
});
