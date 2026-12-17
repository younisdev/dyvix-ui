import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import * as ts from 'typescript';
import { DyvixNav } from '../src';

vi.mock('gsap', async () => ({
  default: (await import('./utils/gsapTestHelpers')).gsapMock,
  gsap: (await import('./utils/gsapTestHelpers')).gsapMock
}));

vi.mock('@gsap/react', async () => ({
  useGSAP: (await import('./utils/gsapTestHelpers')).useGSAPMock
}));

describe('DyvixNav Midnight theme', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('selects and renders the Midnight theme', async () => {
    render(
      <DyvixNav
        animation={null}
        theme="Midnight"
        brand={{ label: 'Dyvix UI', href: '/' }}
        items={[{ label: 'Docs', href: '/docs' }]}
      />
    );

    await waitFor(() => {
      expect(document.querySelector('nav')).toHaveClass('dyvix-nav-midnight');
    });

    expect(screen.getByRole('link', { name: 'Dyvix UI' })).toHaveClass(
      'dyvix-nav-brand'
    );
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveClass(
      'dyvix-nav-link'
    );
  });

  it('registers scoped Midnight source styles and generated API types', () => {
    const css = ts.sys.readFile(
      'src/components/nav/dependencies/style/themes.css'
    );
    const types = ts.sys.readFile(
      'src/components/nav/dependencies/navigation.types.tsx'
    );

    expect(css).toContain('.dyvix-nav-midnight');
    expect(css).toContain(
      'radial-gradient(circle at center, #00024d 0%, #000000 100%)'
    );
    expect(css).toContain('.dyvix-nav-midnight .dyvix-nav-brand');
    expect(css).toContain('.dyvix-nav-midnight .dyvix-nav-link');
    expect(css).toContain('--dyvix-nav-focus: rgb(112, 168, 247);');
    expect(types).toContain("'Midnight'");
  });
});
