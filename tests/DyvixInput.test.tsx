import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { DyvixInput, type DyvixInputType } from '../src';
import userEvent from '@testing-library/user-event';
import { createMockAnimationAndThemeConfig } from './utils/testHelpers';
import { axe } from 'vitest-axe';

vi.mock('gsap', async () => ({
  default: (await import('./utils/gsapTestHelpers')).gsapMock,
  gsap: (await import('./utils/gsapTestHelpers')).gsapMock
}));

vi.mock('@gsap/react', async () => ({
  useGSAP: (await import('./utils/gsapTestHelpers')).useGSAPMock
}));

vi.mock('../src/components/input/validation', () => ({
  Validateinput: vi.fn(async (_animation, theme, type, setConfig) => {
    setConfig({
      ...createMockAnimationAndThemeConfig('Input', theme),
      type: { type: type, class: `dyvix-input-${type}` }
    });
    return { status: 'ok' };
  })
}));

describe('DyvixInput Test', () => {
  beforeEach(() => vi.clearAllMocks());
  const types: Record<DyvixInputType, string | number> = {
    text: 'test',
    password: 'test',
    email: 'test@gmail.com',
    number: 233,
    tel: '2324-232',
    url: 'http://example.com',
    search: 'apple',
    date: '2025-02-23',
    'datetime-local': '2025-03-23T12:00'
  };
  it('renders supported input types with their default values', async () => {
    for (const [key, val] of Object.entries(types)) {
      const { container, unmount } = render(
        <DyvixInput type={key as DyvixInputType} defaultValue={val} />
      );

      const input = container.querySelector('.dyvix-input');
      expect(input).toBeInTheDocument();

      await waitFor(() => {
        expect(input).toHaveAttribute('type', key);
        expect(input).toHaveValue(val);
      });

      unmount();
    }
  });

  it('renders input placeholder', async () => {
    const { container } = render(<DyvixInput placeholder="Test placeholder" />);

    const input = container.querySelector('.dyvix-input');

    expect(input).toBeInTheDocument();

    await waitFor(() => {
      expect(input).toHaveAttribute('placeholder', 'Test placeholder');
    });
  });

  it('renders input autocomplete', async () => {
    const { container } = render(<DyvixInput autoComplete="on" />);

    const input = container.querySelector('.dyvix-input');

    expect(input).toBeInTheDocument();

    await waitFor(() => {
      expect(input).toHaveAttribute('autoComplete', 'on');
    });
  });

  it('types in the input and triggers onFocus, onChange, onBlur', async () => {
    const user = userEvent.setup();

    const onChangeFn = vi.fn();
    const onFocusFn = vi.fn();
    const onBlurFn = vi.fn();
    const onKeyDownFn = vi.fn();
    const onKeyUpFn = vi.fn();
    const toType = 'Hello, world!';
    const { container } = render(
      <DyvixInput
        onChange={onChangeFn}
        onFocus={onFocusFn}
        onBlur={onBlurFn}
        onKeyDown={onKeyDownFn}
        onKeyUp={onKeyUpFn}
      />
    );
    const input = container.querySelector('.dyvix-input') as HTMLInputElement;
    expect(input).toBeInTheDocument();

    await user.click(input);
    expect(onFocusFn).toHaveBeenCalledTimes(1);
    await user.type(input, toType);
    expect(onChangeFn).toHaveBeenCalledTimes(toType.length);
    expect(onKeyDownFn).toHaveBeenCalledTimes(toType.length);
    expect(onKeyUpFn).toHaveBeenCalledTimes(toType.length);
    expect(input).toHaveValue(toType);
    await user.click(document.body);
    expect(onBlurFn).toHaveBeenCalledTimes(1);
  });

  it('prevents disabled input from typing in the input or triggering onFocus, onChange, onBlur', async () => {
    const user = userEvent.setup();
    const onChangeFn = vi.fn();
    const onFocusFn = vi.fn();
    const onBlurFn = vi.fn();
    const onKeyDownFn = vi.fn();
    const onKeyUpFn = vi.fn();
    const toType = 'Hello, world!';
    const { container } = render(
      <DyvixInput
        disabled
        onChange={onChangeFn}
        onFocus={onFocusFn}
        onBlur={onBlurFn}
        onKeyDown={onKeyDownFn}
        onKeyUp={onKeyUpFn}
      />
    );
    const input = container.querySelector('.dyvix-input') as HTMLInputElement;
    expect(input).toBeInTheDocument();
    expect(input).toBeDisabled();

    await user.click(input);
    expect(onFocusFn).not.toHaveBeenCalled();
    await user.type(input, toType);
    expect(onChangeFn).not.toHaveBeenCalled();
    expect(onKeyDownFn).not.toHaveBeenCalled();
    expect(onKeyUpFn).not.toHaveBeenCalled();
    expect(input).toHaveValue('');
    await user.click(document.body);
    expect(onBlurFn).not.toHaveBeenCalled();
  });

  it('prevents changes when input is readOnly', async () => {
    const user = userEvent.setup();
    const onChangeFn = vi.fn();
    const { container } = render(
      <DyvixInput readOnly defaultValue="Initial" onChange={onChangeFn} />
    );
    const input = container.querySelector('.dyvix-input') as HTMLInputElement;
    expect(input).toBeInTheDocument();

    await user.click(input);
    await user.type(input, 'Changed');
    expect(input).toHaveValue('Initial');
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute('readonly');
    expect(onChangeFn).not.toHaveBeenCalled();
  });

  it('checks aria-label placement', () => {
    const { container } = render(<DyvixInput aria-label="Testing Input" />);

    const input = container.querySelector('.dyvix-input');
    expect(input).toHaveAttribute('aria-label', 'Testing Input');
  });
  it('applies background, color, and CSS variable overrides to wrapper', async () => {
    const { container } = render(
      <DyvixInput
        background="#111827"
        color="#f9fafb"
        overrides={{ '--dyvix-input-border-radius': '8px' }}
      />
    );

    await waitFor(() => {
      const wrapper = container.querySelector('.dyvix-input-wrapper');

      expect(wrapper).toBeInTheDocument();
      expect(wrapper).toHaveStyle({
        '--dyvix-input-bg': '#111827',
        '--dyvix-input-color': '#f9fafb',
        '--dyvix-input-border-radius': '8px'
      });
    });
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<DyvixInput placeholder="Test placeholder" />);

    const input = container.querySelector(
      '.dyvix-input-wrapper'
    ) as HTMLElement;
    const results = await axe(input);
    expect(results).toHaveNoViolations();
  });
});
