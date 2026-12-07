import { readFileSync } from 'node:fs';
import { URL as NodeURL } from 'node:url';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { DyvixNav } from '../src';

vi.mock('gsap', () => ({
  default: {
    set: vi.fn(),
    fromTo: vi.fn(),
    to: vi.fn(),
    timeline: vi.fn(() => ({
      to: vi.fn().mockReturnThis()
    }))
  }
}));

vi.mock('@gsap/react', () => ({
  useGSAP: vi.fn()
}));

describe('DyvixNav Test', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    document.head
      .querySelectorAll('style[id^="DYVIX_"]')
      .forEach((style) => style.remove());
  });

  it('accepts the Forest theme and applies its class and styles', async () => {
    const themesCss = readFileSync(
      new NodeURL(
        '../src/components/nav/dependencies/style/themes.css',
        import.meta.url
      ),
      'utf8'
    );
    const themesJson = JSON.parse(
      readFileSync(
        new NodeURL(
          '../src/components/nav/dependencies/themes.json',
          import.meta.url
        ),
        'utf8'
      )
    );

    expect(themesCss).toContain('.dyvix-nav-forest');
    expect(themesJson).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          theme: 'Forest',
          class: 'dyvix-nav-forest'
        })
      ])
    );

    render(
      <DyvixNav animation={null} microanimation={null} theme="Forest">
        <DyvixNav.Brand href="/">Brand</DyvixNav.Brand>
        <DyvixNav.Menu>
          <DyvixNav.Link href="/docs">Docs</DyvixNav.Link>
        </DyvixNav.Menu>
      </DyvixNav>
    );

    const nav = screen.getByRole('navigation');

    await waitFor(() => {
      expect(nav).toHaveClass('dyvix-nav-forest');
    });
  });
});
