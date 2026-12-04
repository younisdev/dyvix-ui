import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DyvixButton } from '../src';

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

vi.mock('../src/components/button/validation', () => ({
  Validatebtn: vi.fn(async (_animation, theme, setConfig) => {
    setConfig({
      theme: theme ? { class: `dyvix-button-${theme.toLowerCase()}` } : null,
      animation: { 'default-duration': 0.3, ease: 'power2.out' }
    });
    return { status: 'ok' };
  })
}));

describe('DyvixButton Test', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders button childen', () => {
    render(<DyvixButton>Test</DyvixButton>);

    expect(screen.getByText('Test')).toBeInTheDocument();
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
});
