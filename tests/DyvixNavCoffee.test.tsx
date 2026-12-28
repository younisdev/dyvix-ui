import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import * as ts from 'typescript';
import { DyvixNav } from '../src';

vi.mock('gsap', async () => ({
  default: (await import('./utils/gsapTestHelpers')).gsapMock,
  gsap: (await import('./utils/gsapTestHelpers')).gsapMock
}));

vi.mock('@gsap/react', async () => ({
  useGSAP: (await import('./utils/gsapTestHelpers')).useGSAPMock
}));

describe('DyvixNav Coffee theme', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('renders the Coffee theme class', async () => {
    render(
      <DyvixNav
        animation={null}
        theme="Coffee"
        brand={{ label: 'Dyvix UI', href: '/' }}
        items={[{ label: 'Docs', href: '/docs' }]}
      />
    );

    await waitFor(() => {
      expect(document.querySelector('nav')).toHaveClass('dyvix-nav-coffee');
    });
  });

  it('has Coffee styles and a generated Coffee type', () => {
    const css = ts.sys.readFile(
      'src/components/nav/dependencies/style/themes.css'
    );
    const types = ts.sys.readFile(
      'src/components/nav/dependencies/navigation.types.tsx'
    );

    expect(css).toContain('.dyvix-nav-coffee {');
    expect(css).toContain('.dyvix-nav-coffee .dyvix-nav-brand');
    expect(css).toContain('.dyvix-nav-coffee .dyvix-nav-link');
    expect(types).toContain("'Coffee'");
  });
});
