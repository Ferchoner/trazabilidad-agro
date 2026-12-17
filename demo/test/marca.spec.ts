// Identidad de Trazeed (T-021, ADR-0026): archivos de marca, colores del manual y contraste de
// los temas claro y oscuro (texto ≥ 4.5:1, controles ≥ 3:1, como en T-015).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..', '..');
const brand = join(root, 'marca');
const css = readFileSync(join(__dirname, '..', 'public', 'estilos.css'), 'utf8');
const siteCss = readFileSync(join(root, 'sitio', 'estilos.css'), 'utf8');

/** Variables `--x: #rrggbb` de un bloque que empieza en `selector {`. */
function tokens(source: string, selector: string): Record<string, string> {
  const start = source.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`No está el bloque ${selector}`);
  const body = source.slice(start, source.indexOf('}', start));
  const out: Record<string, string> = {};
  for (const m of body.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\b/g))
    out[m[1]] = m[2].toLowerCase();
  return out;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const light = tokens(css, ':root');
const darkSystem = tokens(
  css,
  "@media (prefers-color-scheme: dark) {\n  :root:not([data-theme='light'])",
);
const darkForced = tokens(css, ":root[data-theme='dark']");

describe('archivos de marca (ADR-0026)', () => {
  it('trae los logos, el favicon, Quicksand y su licencia', () => {
    for (const f of [
      'logo-color.svg',
      'logo-color-oscuro.svg',
      'logo-horizontal.svg',
      'logo-horizontal-oscuro.svg',
      'icono.svg',
      'icono-oscuro.svg',
      'favicon.svg',
      'fuentes/OFL.txt',
      'LEEME.md',
    ])
      expect(existsSync(join(brand, f))).toBe(true);
    for (const w of [300, 400, 500, 600, 700])
      expect(existsSync(join(brand, 'fuentes', `quicksand-${w}.woff2`))).toBe(true);
  });

  it('los SVG solo usan los colores del manual y no traen estilos internos (CSP style-src)', () => {
    const allowed = new Set(['#161915', '#23e270', '#ffffff']);
    for (const f of readdirSync(brand).filter((n) => n.endsWith('.svg'))) {
      const svg = readFileSync(join(brand, f), 'utf8');
      expect(svg).not.toMatch(/<style|style=|<script|href=/i);
      const colors = [...svg.matchAll(/fill="(#[0-9a-fA-F]{6})"/g)].map((m) => m[1].toLowerCase());
      expect(colors.length).toBeGreaterThan(0);
      for (const c of colors) expect(allowed).toContain(c);
    }
  });

  it('cada fuente que piden las hojas de estilo existe', () => {
    for (const source of [css, siteCss])
      for (const m of source.matchAll(/url\(['"]?(marca\/[^'")]+)['"]?\)/g))
        expect(existsSync(join(root, m[1]))).toBe(true);
  });
});

describe('colores de la interfaz (T-015, ADR-0026)', () => {
  it('los dos bloques del tema oscuro son idénticos', () => {
    expect(darkSystem).toEqual(darkForced);
  });

  it('usa el verde y el negro del manual', () => {
    for (const t of [light, darkForced]) {
      expect(t.brand).toBe('#23e270');
      expect(t['on-brand']).toBe('#161915');
    }
    expect(light.text).toBe('#161915');
    expect(darkForced.bg).toBe('#161915');
  });

  it.each([
    ['claro', light],
    ['oscuro', darkForced],
  ])('tema %s: texto ≥ 4.5:1 y controles ≥ 3:1', (_name, t) => {
    const text: [string, string][] = [
      ['text', 'bg'],
      ['text', 'surface'],
      ['text', 'surface-2'],
      ['muted', 'bg'],
      ['muted', 'surface'],
      ['muted', 'surface-2'],
      ['green', 'surface'],
      ['green', 'bg'],
      ['green-dark', 'green-soft'],
      ['on-brand', 'brand'],
      ['on-brand', 'brand-hover'],
      ['on-green', 'green'],
      ['red', 'surface'],
      ['red', 'red-soft'],
      ['amber', 'amber-soft'],
      ['blue', 'blue-soft'],
    ];
    for (const [fg, bg] of text) {
      expect({ pair: `${fg}/${bg}`, ratio: contrast(t[fg], t[bg]) >= 4.5 }).toEqual({
        pair: `${fg}/${bg}`,
        ratio: true,
      });
    }
    for (const [fg, bg] of [
      ['border-strong', 'surface'],
      ['green', 'surface-2'],
    ]) {
      expect({ pair: `${fg}/${bg}`, ratio: contrast(t[fg], t[bg]) >= 3 }).toEqual({
        pair: `${fg}/${bg}`,
        ratio: true,
      });
    }
  });
});
