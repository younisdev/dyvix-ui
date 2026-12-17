import { readFileSync } from 'node:fs';
import { URL as NodeURL } from 'node:url';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { DyvixNav } from '../src';

vi.mock('gsap', async () => ({
  default: (await import('./utils/gsapTestHelpers')).gsapMock,
  gsap: (await import('./utils/gsapTestHelpers')).gsapMock
}));

vi.mock('@gsap/react', async () => ({
  useGSAP: (await import('./utils/gsapTestHelpers')).useGSAPMock
}));

describe('DyvixNav Crimson theme', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    document.head
      .querySelectorAll('style[id^="DYVIX_"]')
      .forEach((style) => style.remove());
  });

  it('accepts the Crimson theme and applies its class and styles', async () => {
    const themesCss = readFileSync(
      new NodeURL(
        '../src/components/nav/dependencies/style/themes.css',
        import.meta.url
      ),
      'utf8'
    );
    const themesJson = JSON.parse(
      readFileSync(
        new NodeURL('../src/registry/themes.json', import.meta.url),
        'utf8'
      )
    );

    expect(themesCss).toContain('.dyvix-nav-crimson');
    expect(themesJson).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          theme: 'Crimson'
        })
      ])
    );

    render(
      <DyvixNav animation={null} microanimation={null} theme="Crimson">
        <DyvixNav.Brand href="/">Brand</DyvixNav.Brand>
        <DyvixNav.Menu>
          <DyvixNav.Link href="/docs">Docs</DyvixNav.Link>
        </DyvixNav.Menu>
      </DyvixNav>
    );

    const nav = screen.getByRole('navigation');

    await waitFor(() => {
      expect(nav).toHaveClass('dyvix-nav-crimson');
    });
  });
});
