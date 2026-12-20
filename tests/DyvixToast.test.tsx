import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { DyvixToastContainer, dyvixToast } from '../src';
import typesList from '../src/components/toast/dependencies/types.json';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';

vi.mock('gsap', async () => ({
  default: (await import('./utils/gsapTestHelpers')).gsapMock,
  gsap: (await import('./utils/gsapTestHelpers')).gsapMock
}));

vi.mock('@gsap/react', async () => ({
  useGSAP: (await import('./utils/gsapTestHelpers')).useGSAPMock
}));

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

  it('has no accessibility violations', async () => {
    const { container } = render(<DyvixToastContainer duration={100000} />);

    const toast = container.querySelector(
      '.dyvix-toast-container'
    ) as HTMLElement;

    await act(async () => {
      dyvixToast.success('Success Message');
      dyvixToast.error('Error Message');
      dyvixToast.warning('Warning Message');
      dyvixToast.info('Info Message');
    });

    vi.useRealTimers();
    try {
      const results = await axe(toast);
      expect(results).toHaveNoViolations();
    } finally {
      vi.useFakeTimers();
    }

    expect(screen.queryByText('Success Message')).toBeInTheDocument();
    expect(screen.queryByText('Error Message')).toBeInTheDocument();
    expect(screen.queryByText('Warning Message')).toBeInTheDocument();
    expect(screen.queryByText('Info Message')).toBeInTheDocument();
  });
});
