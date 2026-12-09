import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { DyvixToastContainer, dyvixToast } from '../src';
import typesList from '../src/components/toast/dependencies/types.json';

vi.mock('gsap', () => ({
  default: {
    set: vi.fn(),
    fromTo: vi.fn(),
    to: vi.fn(),
    timeline: vi.fn(() => ({
      fromTo: vi.fn().mockReturnThis(),
      to: vi.fn().mockReturnThis()
    }))
  }
}));
vi.mock('@gsap/react', async () => {
  const React = await import('react');
  return {
    useGSAP: (
      cb: () => void,
      deps?: unknown[] | { dependencies?: unknown[] }
    ) => {
      const depArray = Array.isArray(deps)
  ? deps
  : (deps?.dependencies ?? []);
      React.useEffect(() => {
        cb();
      }, depArray);
    }
  };
});

vi.mock('../src/components/toast/validation', () => ({
  ValidateToast: vi.fn(async (...args: unknown[]) => {
    const type = typeof args[0] === 'string' ? args[0] : '';
    const callback = args.find(
      (arg): arg is (value: unknown) => void => typeof arg === 'function'
    );
    callback?.({
      type: type ? { class: `dyvix-toast-${type.toLowerCase()}` } : null
    });
    return { status: 'ok' };
  }),
  ValidateContainer: vi.fn(async (...args: unknown[]) => {
    const callback = args.find(
      (arg): arg is (value: unknown) => void => typeof arg === 'function'
    );
    callback?.({
      position: null,
      animation: null
    });
    return { status: 'ok' };
  })
}));

describe('DyvixToast Test', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders DyvixToastContainer', () => {
    const { container } = render(<DyvixToastContainer />);

    const toastContainer = container.querySelector('.dyvix-toast-container');

    expect(toastContainer).toBeInTheDocument();
  });

  it('renders toast message in DyvixToastContainer and unmounts after certain duration', async () => {
    const { container } = render(<DyvixToastContainer duration={3000} />);
    const toastContainer = container.querySelector('.dyvix-toast-container');

    await act(async () => {
      dyvixToast.info('This is a test');
    });

    const toastMsg = toastContainer?.querySelector(
      '.dyvix-toast-info .dyvix-toast-content'
    ) as HTMLSpanElement;
    expect(toastMsg).toHaveTextContent('This is a test');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });

    expect(screen.queryByText('This is a test')).not.toBeInTheDocument();
    expect(
      toastContainer?.querySelector('.dyvix-toast-info')
    ).not.toBeInTheDocument();
  });

  it('renders multiple toasts simultaneously', async () => {
    render(<DyvixToastContainer duration={3000} />);

    await act(async () => {
      dyvixToast.success('Success Message');
      dyvixToast.error('Error Message');
    });

    expect(screen.queryByText('Success Message')).toBeInTheDocument();
    expect(screen.queryByText('Error Message')).toBeInTheDocument();
  });

  it.each(typesList)('$type is valid and executes', async (typeIdentifier) => {
    const { container } = render(<DyvixToastContainer duration={3000} />);
    const toastContainer = container.querySelector('.dyvix-toast-container');

    const toastKey =
      typeIdentifier.type.toLowerCase() as keyof typeof dyvixToast;
    const toastFn = dyvixToast[toastKey];

    expect(toastFn).toBeTypeOf('function');

    await act(async () => {
      toastFn('This is a test');
    });

    const toastMsg = toastContainer?.querySelector(
      `.${typeIdentifier.class} .dyvix-toast-content`
    ) as HTMLSpanElement;

    expect(toastMsg).toHaveTextContent('This is a test');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });

    expect(screen.queryByText('This is a test')).not.toBeInTheDocument();
  });
});
