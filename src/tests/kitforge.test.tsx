import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from '../App';
import { TOOL_CATEGORIES, TOOLS_REGISTRY, getToolsByCategory, matchToolsForFile } from '../registry/tools';
import { detectFileKind, formatBytes, replaceExtension, validateFiles } from '../utils/fileUtils';
import { parsePageRange } from '../utils/pdfUtils';

describe('Tool Registry Integrity', () => {
  it('has all 13 categories populated with implemented tools', () => {
    expect(TOOL_CATEGORIES.length).toBe(13);
    for (const cat of TOOL_CATEGORIES) {
      const tools = getToolsByCategory(cat.id);
      expect(tools.length).toBeGreaterThan(0);
    }
  });

  it('has unique tool IDs and routes', () => {
    const ids = new Set(TOOLS_REGISTRY.map((t) => t.id));
    const routes = new Set(TOOLS_REGISTRY.map((t) => t.route));
    expect(ids.size).toBe(TOOLS_REGISTRY.length);
    expect(routes.size).toBe(TOOLS_REGISTRY.length);
    expect(TOOLS_REGISTRY.every((t) => t.status === 'implemented')).toBe(true);
  });

  it('matches uploaded files to appropriate tools', () => {
    const pngFile = new File(['abc'], 'photo.png', { type: 'image/png' });
    const pdfFile = new File(['%PDF'], 'doc.pdf', { type: 'application/pdf' });
    expect(matchToolsForFile(pngFile).some((t) => t.id === 'image-compressor')).toBe(true);
    expect(matchToolsForFile(pdfFile).some((t) => t.id === 'pdf-merge')).toBe(true);
  });
});

describe('File & PDF Utilities', () => {
  it('formats byte sizes cleanly', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1048576)).toBe('1 MB');
  });

  it('detects file kinds and replaces extensions', () => {
    expect(detectFileKind(new File([''], 'data.csv', { type: 'text/csv' })).kind).toBe('csv');
    expect(detectFileKind(new File([''], 'vector.svg', { type: 'image/svg+xml' })).kind).toBe('svg');
    expect(replaceExtension('photo.png', '.webp')).toBe('photo.webp');
  });

  it('validates file extensions and size limits', () => {
    const ok = new File(['hello'], 'test.json', { type: 'application/json' });
    const bad = new File(['hello'], 'script.exe', { type: 'application/x-msdownload' });
    const res = validateFiles([ok, bad], { acceptedExtensions: ['.json'] });
    expect(res.valid).toHaveLength(1);
    expect(res.errors).toHaveLength(1);
  });

  it('parses PDF page ranges accurately', () => {
    expect(parsePageRange('1-3, 5, 10', 6)).toEqual([1, 2, 3, 5]);
  });
});

describe('KitForge App UI', () => {
  it('renders homepage, opens Ctrl+K search, and toggles theme', async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText(/Every everyday utility, running privately in your browser/i)).toBeInTheDocument();
    }, { timeout: 15000 });

    // Open search modal via Ctrl+K
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    const dialog = screen.getByRole('dialog');
    const searchInput = within(dialog).getByPlaceholderText(/Search tools by name/i);
    fireEvent.change(searchInput, { target: { value: 'jwt' } });
    expect(within(dialog).getByRole('option', { name: /JWT Decoder & Inspector/ })).toBeInTheDocument();

    // Close search
    fireEvent.keyDown(searchInput, { key: 'Escape' });

    // Toggle theme
    const themeBtn = screen.getByLabelText('Toggle color theme');
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  }, 30000);
});
