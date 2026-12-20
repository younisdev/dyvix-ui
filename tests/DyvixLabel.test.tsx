import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { DyvixLabel } from '../src';
import { createMockAnimationAndThemeConfig } from './utils/testHelpers';
import { axe } from 'vitest-axe';

vi.mock('gsap', async () => ({
  default: (await import('./utils/gsapTestHelpers')).gsapMock,
  gsap: (await import('./utils/gsapTestHelpers')).gsapMock
}));

vi.mock('@gsap/react', async () => ({
  useGSAP: (await import('./utils/gsapTestHelpers')).useGSAPMock
}));

vi.mock('../src/components/label/validation', () => ({
  Validatelbl: vi.fn(async (_animation, theme, setConfig) => {
    setConfig(createMockAnimationAndThemeConfig('Label', theme));
    return { status: 'ok' };
  })
}));

describe('DyvixLabel Test', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders label children', async () => {
    render(<DyvixLabel>Test</DyvixLabel>);

    expect(await screen.findByText('Test')).toBeInTheDocument();
  });

  it('applies background, color, and CSS variable overrides to wrapper', async () => {
    render(
      <DyvixLabel
        background="#111827"
        color="#f9fafb"
        overrides={{ '--dyvix-label-border-radius': '8px' }}
      >
        Test
      </DyvixLabel>
    );

    await waitFor(async () => {
      const lbl = await screen.findByText('Test');
      const wrapper = lbl.closest('.dyvix-label-wrapper');

      expect(wrapper).toHaveStyle({
        '--dyvix-label-bg': '#111827',
        '--dyvix-label-color': '#f9fafb',
        '--dyvix-label-border-radius': '8px'
      });
    });
  });

  it('checks aria-label placement (Dyvix Smart Prop splitting test)', async () => {
    render(<DyvixLabel aria-label="Testing label">Test</DyvixLabel>);

    const lbl = await screen.findByText('Test');
    expect(lbl).toHaveAttribute('aria-label', 'Testing label');
  });

  it('checks html for attribute', async () => {
    render(
      <>
        <DyvixLabel htmlFor="tst-input">Test</DyvixLabel>
        <input type="text" id={'tst-input'} />
      </>
    );

    const lbl = await screen.findByText('Test');
    expect(lbl).toHaveAttribute('for', 'tst-input');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <DyvixLabel htmlFor="tst-input">Test</DyvixLabel>
        <input type="text" id={'tst-input'} />
      </>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
