import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import { DyvixSelect } from '../src';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';

vi.mock('gsap', async () => ({
  default: (await import('./utils/gsapTestHelpers')).gsapMock,
  gsap: (await import('./utils/gsapTestHelpers')).gsapMock
}));

vi.mock('@gsap/react', async () => ({
  useGSAP: (await import('./utils/gsapTestHelpers')).useGSAPMock
}));

vi.mock('../src/components/select/validation', () => ({
  ValidateSelect: vi.fn(
    async (_elements, _parsedType, _animation, theme, setConfig) => {
      setConfig({
        theme: theme ? { class: `dyvix-select-${theme.toLowerCase()}` } : null,
        animation: { 'default-duration': 0.3, ease: 'power2.out' }
      });

      return { status: 'ok' };
    }
  )
}));

describe('DyvixSelect Test', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders select options from elements and updates value on selection', async () => {
    let resultData: unknown;
    const onChangeFn = vi.fn((data) => {
      resultData = data;
    });
    const user = userEvent.setup();

    render(
      <DyvixSelect
        placeholder="Test placeholder"
        elements={[1, 2, 3]}
        onChange={onChangeFn}
      />
    );

    const input = screen.getByRole('combobox') as HTMLInputElement;
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('placeholder', 'Test placeholder');
    await user.click(input);

    const listbox = screen.getByRole('listbox');
    expect(listbox).toBeInTheDocument();

    const items = within(listbox).getAllByRole('option') as HTMLElement[];
    expect(items).toHaveLength(3);

    const targetOption = items[2]!;
    await user.click(targetOption);

    expect(input.value).toBe('3');
    expect(onChangeFn).toHaveBeenCalledTimes(1);
    expect(resultData).toBe(3);

    await user.clear(input);
    await user.tab();
    await user.click(input);
    onChangeFn.mockClear();

    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}{Enter}');

    expect(input.value).toBe('1');
    expect(onChangeFn).toHaveBeenCalledTimes(1);
    expect(resultData).toBe(1);
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });
  it('prevents opening, selection, and keyboard interaction when disabled', async () => {
    const onChangeFn = vi.fn();
    const user = userEvent.setup();

    const { container } = render(
      <DyvixSelect
        elements={['one', 'two', 'three']}
        onChange={onChangeFn}
        disabled
      />
    );

    const wrapper = container.querySelector('.dyvix-select-wrapper');
    const input = screen.getByRole('combobox') as HTMLInputElement;

    expect(input).toBeDisabled();
    expect(wrapper).toHaveAttribute('data-disabled', 'true');

    await user.click(input);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).toHaveAttribute('aria-expanded', 'false');

    await user.keyboard('{ArrowDown}{Enter}');
    expect(input.value).toBe('');
    expect(onChangeFn).not.toHaveBeenCalled();
  });
  it('autocomplete mode only shows when the input is typed in', async () => {
    let resultData: unknown;
    const onChangeFn = vi.fn((data) => {
      resultData = data;
    });
    const user = userEvent.setup();

    render(
      <DyvixSelect
        type="autocomplete"
        elements={['Hello', 'test1', 'test2']}
        onChange={onChangeFn}
      />
    );

    const input = screen.getByRole('combobox') as HTMLInputElement;
    expect(input).toBeInTheDocument();

    await user.click(input);

    const listbox = screen.queryByRole('listbox');
    expect(listbox).not.toBeInTheDocument();

    await user.type(input, 'hell');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(input.value).toBe('Hello');
    expect(onChangeFn).toHaveBeenCalled();
    expect(resultData).toBe('Hello');
  });

  it('closes the dropdown when clicked outside or escape is clicked', async () => {
    const user = userEvent.setup();

    render(<DyvixSelect elements={['Hello', 'test1', 'test2']} />);

    const input = screen.getByRole('combobox') as HTMLInputElement;
    expect(input).toBeInTheDocument();

    await user.click(input);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(input).toHaveAttribute('aria-expanded', 'true');

    await user.click(document.body);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).toHaveAttribute('aria-expanded', 'false');

    await user.click(input);
    const listbox = screen.getByRole('listbox');
    expect(listbox).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(listbox).toHaveAttribute('aria-hidden', 'true');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('applies background, color, and CSS variable overrides to wrapper', async () => {
    const { container } = render(
      <DyvixSelect
        elements={[1, 2, 3]}
        background="#111827"
        dropdownBackground="#111827"
        color="#f9fafb"
        overrides={{ '--dyvix-select-border-radius': '8px' }}
      />
    );

    await waitFor(() => {
      const wrapper = container.querySelector('.dyvix-select-wrapper');
      const listbox = screen.getByRole('listbox', { hidden: true });

      expect(wrapper).toHaveStyle({
        '--dyvix-select-bg': '#111827',
        '--dyvix-select-input-bg': '#111827',
        '--dyvix-select-color': '#f9fafb',
        '--dyvix-select-border-radius': '8px'
      });

      expect(listbox).toHaveStyle({
        '--dyvix-select-dropdown-bg': '#111827'
      });
    });
  });

  it('has no accessibility violations', async () => {
    const user = userEvent.setup();

    const { container } = render(<DyvixSelect elements={[1, 2, 3]} />);

    const select = container.querySelector(
      '.dyvix-select-wrapper'
    ) as HTMLElement;
    const input = screen.getByRole('combobox') as HTMLInputElement;
    expect(input).toBeInTheDocument();

    await user.click(input);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    const results = await axe(select);
    expect(results).toHaveNoViolations();
  });
});
