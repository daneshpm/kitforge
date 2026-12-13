import { describe, expect, it } from 'vitest';
import { md5 } from '../tools/developer/md5';
import { beautifyCss, formatSql, minifyCss, minifyHtml, minifyXml, prettyHtml, prettyMarkup } from '../tools/developer/markupFormat';
import { parseJson, serialize } from '../tools/developer/jsonFormat';
import { hslToRgb, parseColor, rgbToCmyk, rgbToHsl, toHex } from '../tools/developer/colorHelpers';
import { flatten, unflatten } from '../tools/data/jsonFlatten';
import { TEMP_UNITS, UNIT_FACTORS, convertTemp } from '../tools/utilities/unitHelpers';

const enc = (s: string) => new TextEncoder().encode(s);

describe('md5', () => {
  it('matches RFC 1321 vectors', () => {
    expect(md5(enc(''))).toBe('d41d8cd98f00b204e9800998ecf8427e');
    expect(md5(enc('abc'))).toBe('900150983cd24fb0d6963f7d28e17f72');
    expect(md5(enc('message digest'))).toBe('f96b697d7cb7938d525a2f31aaf161d0');
    expect(md5(enc('The quick brown fox jumps over the lazy dog'))).toBe('9e107d9d372bb6826bd81d3542a419d6');
  });
  it('handles multi-block input', () => {
    expect(md5(enc('1234567890'.repeat(8)))).toBe('57edf4a22be3c955ac49da2e2107b67a');
  });
});

describe('markup formatters', () => {
  it('pretty-prints and minifies XML round trip', () => {
    const xml = '<a><b>1</b><c/></a>';
    const pretty = prettyMarkup(xml, false);
    expect(pretty).toContain('\n');
    expect(pretty).toMatch(/^<a>/);
    expect(minifyXml(pretty)).toBe(xml);
  });
  it('indents HTML and keeps void elements flat', () => {
    const out = prettyHtml('<div><p>Hi</p><br><img src="x"></div>');
    expect(out.split('\n').length).toBeGreaterThan(2);
    expect(out).toContain('<br>');
    expect(minifyHtml('<div>\n  <p>Hi</p>\n</div>')).toBe('<div><p>Hi</p></div>');
  });
  it('minifies and beautifies CSS', () => {
    const css = 'a { color : red ; }\n/* c */\nb{margin:0}';
    const min = minifyCss(css);
    expect(min).not.toMatch(/\s{2,}|\/\*/);
    expect(min).toMatch(/a\{color:\s?red/);
    const nice = beautifyCss(min);
    expect(nice).toContain('a {');
    expect(nice).toContain('color: red;');
  });
  it('formats SQL keywords onto new lines', () => {
    const out = formatSql('select id, name from users where id = 1 order by name');
    expect(out.split('\n').length).toBeGreaterThan(2);
    expect(out).toMatch(/FROM/i);
  });
});

describe('json formatting', () => {
  it('preserves number literals exactly', () => {
    const v = parseJson('{"a":1.0,"big":12345678901234567890,"n":2}');
    expect(serialize(v, 0, false)).toBe('{"a":1.0,"big":12345678901234567890,"n":2}');
  });
  it('indents and sorts keys', () => {
    const v = parseJson('{"b":1,"a":[1,2]}');
    expect(serialize(v, 2, true)).toBe('{\n  "a": [\n    1,\n    2\n  ],\n  "b": 1\n}');
  });
  it('rejects invalid json', () => {
    expect(() => parseJson('{oops')).toThrow();
  });
});

describe('color helpers', () => {
  it('parses hex, rgb and hsl', () => {
    expect(parseColor('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseColor('ff8000')).toEqual({ r: 255, g: 128, b: 0 });
    expect(parseColor('rgb(10, 20, 30)')).toEqual({ r: 10, g: 20, b: 30 });
    expect(parseColor('hsl(0, 100%, 50%)')).toEqual({ r: 255, g: 0, b: 0 });
  });
  it('rejects invalid colors', () => {
    expect(parseColor('#12')).toBeNull();
    expect(parseColor('rgb(300, 0, 0)')).toBeNull();
    expect(parseColor('hsl(10, 200%, 50%)')).toBeNull();
    expect(parseColor('banana')).toBeNull();
  });
  it('converts between models', () => {
    expect(toHex({ r: 255, g: 128, b: 0 })).toBe('#ff8000');
    expect(rgbToHsl(255, 0, 0)).toEqual({ h: 0, s: 100, l: 50 });
    expect(rgbToHsl(0, 0, 0)).toEqual({ h: 0, s: 0, l: 0 });
    expect(hslToRgb(120, 100, 50)).toEqual({ r: 0, g: 255, b: 0 });
    expect(rgbToCmyk(0, 0, 0)).toEqual({ c: 0, m: 0, y: 0, k: 100 });
    expect(rgbToCmyk(255, 0, 0)).toEqual({ c: 0, m: 100, y: 100, k: 0 });
  });
});

describe('json <-> csv flatten helpers', () => {
  it('flattens nested objects with dotted keys', () => {
    const out: Record<string, unknown> = {};
    flatten({ a: { b: 1, c: [1, 2] }, d: 'x', e: {}, f: null }, '', out as never);
    expect(out).toEqual({ 'a.b': 1, 'a.c': '[1,2]', d: 'x', e: '{}', f: null });
  });
  it('unflattens back and skips empty cells', () => {
    expect(unflatten({ 'a.b': 1, 'a.c': '[1,2]', d: 'x', e: '{}', gone: '', nul: null })).toEqual({
      a: { b: 1, c: [1, 2] },
      d: 'x',
      e: {},
    });
  });
  it('round-trips', () => {
    const src = { user: { name: 'Ann', tags: ['a', 'b'] }, n: 3 };
    const flat: Record<string, unknown> = {};
    flatten(src, '', flat as never);
    expect(unflatten(flat)).toEqual(src);
  });
});

describe('unit conversion helpers', () => {
  it('converts temperatures', () => {
    expect(convertTemp(100, 'Celsius', 'Fahrenheit')).toBeCloseTo(212);
    expect(convertTemp(32, 'Fahrenheit', 'Celsius')).toBeCloseTo(0);
    expect(convertTemp(0, 'Celsius', 'Kelvin')).toBeCloseTo(273.15);
    expect(convertTemp(300, 'Kelvin', 'Kelvin')).toBeCloseTo(300);
    expect(TEMP_UNITS).toHaveLength(3);
  });
  it('has sane factor tables', () => {
    for (const [group, table] of Object.entries(UNIT_FACTORS)) {
      for (const [unit, f] of Object.entries(table)) expect(f, `${group}/${unit}`).toBeGreaterThan(0);
    }
    expect(UNIT_FACTORS.length.Kilometer / UNIT_FACTORS.length.Meter).toBe(1000);
    expect(UNIT_FACTORS.length.Mile / UNIT_FACTORS.length.Foot).toBeCloseTo(5280);
    expect(UNIT_FACTORS.time.Day / UNIT_FACTORS.time.Hour).toBe(24);
  });
});
