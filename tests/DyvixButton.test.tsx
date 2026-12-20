import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DyvixButton } from '../src';
import { Validatebtn } from '../src/components/button/validation';
import { createMockAnimationAndThemeConfig } from './utils/testHelpers';
import { gsapMock } from './utils/gsapTestHelpers';
import { axe } from 'vitest-axe';

vi.mock('gsap', async () => ({
  default: (await import('./utils/gsapTestHelpers')).gsapMock,
  gsap: (await import('./utils/gsapTestHelpers')).gsapMock
}));

vi.mock('@gsap/react', async () => ({
  useGSAP: (await import('./utils/gsapTestHelpers')).useGSAPMock
}));

vi.mock('../src/components/button/validation', () => ({
  Validatebtn: vi.fn(async (_animation, theme, setConfig) => {
    setConfig(createMockAnimationAndThemeConfig('Button', theme));
    return { status: 'ok' };
  })
}));

describe('DyvixButton Test', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders button childen', () => {
    render(<DyvixButton>Test</DyvixButton>);

    expect(screen.getByText('Test')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Test' }));
  });

  it('triggers the button', () => {
    const onClickFn = vi.fn();

    render(<DyvixButton onClick={onClickFn}>Run</DyvixButton>);
    const btn = screen.getByRole('button', { name: 'Run' });
    fireEvent.click(btn);

    expect(onClickFn).toHaveBeenCalledTimes(1);
  });

  it('prevents button triggering when disabled', () => {
    const onClickFn = vi.fn();

    render(
      <DyvixButton onClick={onClickFn} disabled>
        Run
      </DyvixButton>
    );
    const btn = screen.getByRole('button', { name: 'Run' });
    fireEvent.click(btn);
    expect(btn).toBeDisabled();
    expect(onClickFn).not.toHaveBeenCalled();
  });

  it('applies background, color, and CSS variable overrides to wrapper', async () => {
    render(
      <DyvixButton
        background="#111827"
        color="#f9fafb"
        overrides={{ '--dyvix-button-border-radius': '8px' }}
      >
        Save
      </DyvixButton>
    );

    await waitFor(() => {
      const wrapper = screen.getByRole('button', {
        name: 'Save'
      }).parentElement;

      expect(wrapper).toHaveStyle({
        '--dyvix-button-bg': '#111827',
        '--dyvix-button-color': '#f9fafb',
        '--dyvix-button-border-radius': '8px'
      });
    });
  });

  it('runs the configured animation and adds it to a supplied timeline', async () => {
    const { rerender } = render(
      <DyvixButton animation="fade">Animated</DyvixButton>
    );

    await waitFor(() => {
      expect(gsapMock.fromTo).toHaveBeenCalled();
    });

    const timeline = { fromTo: vi.fn() };
    rerender(
      <DyvixButton animation="zoom" timeline={timeline as never}>
        Animated
      </DyvixButton>
    );

    await waitFor(() => {
      expect(timeline.fromTo).toHaveBeenCalled();
    });
  });

  it('has no accessibility violations', async () => {
    render(<DyvixButton>Test</DyvixButton>);

    const btn = screen.queryByRole('button') as HTMLButtonElement;
    const results = await axe(btn);
    expect(results).toHaveNoViolations();
  });
});
