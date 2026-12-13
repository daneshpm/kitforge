import { Component, Suspense, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../context/AppContext';
import { TOOLS_REGISTRY } from '../registry/tools';

class Catcher extends Component<{ children: ReactNode; onError: (e: unknown) => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(e: unknown) {
    this.props.onError(e);
  }
  render() {
    return this.state.failed ? <div data-testid="failed" /> : this.props.children;
  }
}

describe('tool render smoke tests', () => {
  it.each(TOOLS_REGISTRY.map((t) => [t.id, t] as const))(
    '%s renders without throwing',
    async (_id, tool) => {
      const errors: unknown[] = [];
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const Tool = tool.component;
      const { container, queryByTestId } = render(
        <MemoryRouter initialEntries={[tool.route]}>
          <AppProvider>
            <Catcher onError={(e) => errors.push(e)}>
              <Suspense fallback={<div data-testid="loading" />}>
                <Tool tool={tool} />
              </Suspense>
            </Catcher>
          </AppProvider>
        </MemoryRouter>
      );
      await waitFor(() => expect(queryByTestId('loading')).toBeNull(), { timeout: 15000 });
      expect(errors, String(errors[0])).toHaveLength(0);
      expect(queryByTestId('failed')).toBeNull();
      expect(container.innerHTML.length).toBeGreaterThan(0);
      cleanup();
      spy.mockRestore();
    },
    20000
  );
});
