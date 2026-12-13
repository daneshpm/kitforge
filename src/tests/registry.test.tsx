import { describe, expect, it } from 'vitest';
import { TOOL_CATEGORIES, TOOLS_REGISTRY, getToolById, getToolsByCategory } from '../registry/tools';

describe('tool registry', () => {
  const categoryIds = new Set<string>(TOOL_CATEGORIES.map((c) => c.id));

  it('has unique category ids', () => {
    expect(categoryIds.size).toBe(TOOL_CATEGORIES.length);
  });

  it('every category has at least one tool', () => {
    for (const c of TOOL_CATEGORIES) expect(getToolsByCategory(c.id).length, c.id).toBeGreaterThan(0);
  });

  it('has unique, URL-safe ids', () => {
    const ids = TOOLS_REGISTRY.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it.each(TOOLS_REGISTRY.map((t) => [t.id, t] as const))('%s has complete metadata', (_id, t) => {
    expect(t.route).toBe(`/tool/${t.id}`);
    expect(categoryIds.has(t.category)).toBe(true);
    expect(t.name.trim().length).toBeGreaterThan(0);
    expect(t.description.trim().length).toBeGreaterThan(0);
    expect(t.iconName.length).toBeGreaterThan(0);
    expect(Array.isArray(t.tags)).toBe(true);
    expect(['implemented', 'beta']).toContain(t.status);
    expect(t.component).toBeTruthy();
    expect(getToolById(t.id)).toBe(t);
  });

  it('returns undefined for unknown ids', () => {
    expect(getToolById('nope')).toBeUndefined();
  });
});
