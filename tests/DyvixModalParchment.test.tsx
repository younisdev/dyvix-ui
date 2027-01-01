import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import * as ts from 'typescript';
import { DYVIX_GLOBAL_THEME, DyvixModal } from '../src';
import { InterceptAnyError } from './utils/testHelpers';

vi.mock('gsap', async () => ({
  default: (await import('./utils/gsapTestHelpers')).gsapMock,
  gsap: (await import('./utils/gsapTestHelpers')).gsapMock
}));

vi.mock('@gsap/react', async () => ({
  useGSAP: (await import('./utils/gsapTestHelpers')).useGSAPMock
}));

function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (v: number) =>
    v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = Math.max(relativeLuminance(fg), relativeLuminance(bg));
  const l2 = Math.min(relativeLuminance(fg), relativeLuminance(bg));
  return (l1 + 0.05) / (l2 + 0.05);
}

describe('DyvixModal Parchment theme', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    Element.prototype.scrollIntoView = vi.fn();
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.show = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
  });

  it('is registered in modal themes, global registry, constants, types, and CSS', () => {
    const modalThemes = JSON.parse(
      ts.sys.readFile('src/components/modal/dependencies/themes.json') || '[]'
    ) as Array<{
      theme: string;
      class: string;
      'default-animation': string;
      radiused: boolean;
    }>;
    const globalThemes = JSON.parse(
      ts.sys.readFile('src/registry/themes.json') || '[]'
    ) as Array<{ theme: string; 'default-animation': string }>;
    const modalTypes =
      ts.sys.readFile('src/components/modal/dependencies/modal.types.tsx') ||
      '';
    const css =
      ts.sys.readFile('src/components/modal/dependencies/style/themes.css') ||
      '';

    expect(modalThemes).toContainEqual({
      theme: 'Parchment',
      class: 'dyvix-modal-parchment',
      'default-animation': 'fade',
      radiused: false
    });
    expect(globalThemes).toContainEqual({
      theme: 'Parchment',
      'default-animation': 'fade'
    });
    expect(DYVIX_GLOBAL_THEME.PARCHMENT).toBe('Parchment');
    expect(modalTypes).toContain("'Parchment'");
    expect(css).toContain('.dyvix-modal-parchment {');
    expect(css).toContain('.dyvix-modal-parchment:hover {');
    expect(css).toContain('.dyvix-modal-parchment .dyvix-modal-button {');
    expect(css).toContain('.dyvix-modal-parchment .dyvix-modal-button:focus {');
    expect(css).toContain('.dyvix-modal-parchment .dyvix-modal-input:focus {');
    expect(css).toContain('.dyvix-modal-parchment .dyvix-modal-close:focus {');
    expect(css).toContain(
      ".dyvix-modal-parchment .dyvix-modal-checkbox[aria-checked='true'] {"
    );
    expect(css).toContain('.dyvix-select-input:hover {');
    expect(css).toContain('.dyvix-select-input:focus {');
    expect(css).toContain('.dyvix-select-input:active {');
    expect(css).toContain('.dyvix-select-input::placeholder {');
    expect(css).toContain(".dyvix-select-dropdown-item[data-active='true'] {");
    expect(css).toContain('.dyvix-select-dropdown::-webkit-scrollbar-thumb {');
    expect(css).toContain(
      '.dyvix-select-dropdown::-webkit-scrollbar-thumb:hover {'
    );
    expect(css).toContain('border-bottom-color: rgba(133, 108, 82, 0.35);');
    expect(css).toContain('background-repeat: no-repeat;');
    expect(css).toContain('background-position: right 0.875rem center;');
    expect(css).toContain('background-size: 1.1rem;');
    expect(css).toContain('padding-right: 2.5rem;');
    expect(css).toContain('.dyvix-modal-parchment .modal-dyvix-select:hover {');
    expect(css).toContain('.dyvix-modal-parchment .modal-dyvix-select:focus {');
    expect(css).toContain('overflow-y: auto;');
    expect(css).toContain('scrollbar-color: #856c52 #efe5d1;');
    expect(css).toContain('.dyvix-modal-parchment::-webkit-scrollbar {');
    expect(css).toContain('.dyvix-modal-parchment::-webkit-scrollbar-track {');
    expect(css).toContain('.dyvix-modal-parchment::-webkit-scrollbar-thumb {');
    expect(css).toContain(
      '.dyvix-modal-parchment::-webkit-scrollbar-thumb:hover {'
    );
    expect(css).toContain(
      '.dyvix-modal-parchment .dyvix-modal-button-holder {'
    );
  });

  it('meets WCAG AA contrast ratios across Parchment surfaces, text, buttons, inputs, and focus rings', () => {
    const css =
      ts.sys.readFile('src/components/modal/dependencies/style/themes.css') ||
      '';

    // Ensure key colors are present in themes.css
    for (const color of [
      '#fcf7ec',
      '#f6efe0',
      '#e9dcc4',
      '#1f160f',
      '#2d2218',
      '#fcf8ef',
      '#634f3b',
      '#856c52',
      '#8a4319',
      '#5c3419',
      '#482711',
      '#381d0c',
      '#4f3e2e',
      '#9f1f1a',
      '#2e6637',
      '#faf3e4',
      '#f2e8d4',
      '#423224'
    ]) {
      expect(css).toContain(color);
    }

    // Text contrast >= 4.5:1 (WCAG 2.1 AA normal text)
    expect(contrastRatio('#2d2218', '#f6efe0')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#2d2218', '#e9dcc4')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#1f160f', '#f6efe0')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#1f160f', '#e9dcc4')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#2d2218', '#fcf8ef')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#634f3b', '#fcf8ef')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#fcf7ec', '#5c3419')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#fffaf0', '#482711')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#fffaf0', '#381d0c')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#4f3e2e', '#f6efe0')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#9f1f1a', '#f6efe0')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#9f1f1a', '#e9dcc4')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#2d2218', '#faf3e4')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#1f160f', '#ebe0ca')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#423224', '#f2e8d4')).toBeGreaterThanOrEqual(4.5);

    // Non-text UI & focus indicator contrast >= 3:1 (WCAG 2.1 AA)
    expect(contrastRatio('#8a4319', '#f6efe0')).toBeGreaterThanOrEqual(3);
    expect(contrastRatio('#8a4319', '#e9dcc4')).toBeGreaterThanOrEqual(3);
    expect(contrastRatio('#856c52', '#fcf8ef')).toBeGreaterThanOrEqual(3);
    expect(contrastRatio('#856c52', '#f6efe0')).toBeGreaterThanOrEqual(3);
    expect(contrastRatio('#5c3419', '#f6efe0')).toBeGreaterThanOrEqual(3);
    expect(contrastRatio('#2e6637', '#f6efe0')).toBeGreaterThanOrEqual(3);
  });

  it('renders Parchment modal with form inputs, buttons, and zero errors', async () => {
    const onSubmit = vi.fn();
    const { container, errors } = await InterceptAnyError(
      <DyvixModal
        theme="Parchment"
        title="Journal Entry"
        onSubmit={onSubmit}
        elements={[
          {
            type: 'text',
            placeholder: 'Title',
            id: 'entry-title',
            name: 'entryTitle',
            amount: 1
          },
          {
            type: 'textarea',
            placeholder: 'Notes',
            id: 'entry-notes',
            name: 'entryNotes',
            amount: 1
          },
          {
            type: 'select',
            placeholder: 'Category',
            options: ['Draft', 'Published'],
            id: 'entry-category',
            name: 'entryCategory',
            amount: 1
          },
          {
            type: 'checkbox',
            placeholder: 'Confirm entry',
            id: 'entry-confirm',
            name: 'entryConfirm',
            amount: 1
          }
        ]}
      />,
      true
    );

    expect(errors).toHaveLength(0);

    const form = container.querySelector('form.dyvix-modal');
    expect(form).toHaveClass('dyvix-modal-parchment');

    const user = userEvent.setup();
    const titleInput = screen.getByRole('textbox', { name: 'Title' });
    const notesInput = screen.getByRole('textbox', { name: 'Notes' });
    const selectInput = screen.getByRole('combobox', { name: 'Category' });
    const checkbox = screen.getByRole('checkbox');
    const submitBtn = screen.getByRole('button', { name: 'Submit' });

    await user.type(titleInput, 'First Page');
    await user.type(notesInput, 'Warm light theme');
    await user.selectOptions(selectInput, 'Published');
    await user.click(checkbox);
    expect(checkbox).toHaveAttribute('aria-checked', 'true');

    await user.click(submitBtn);
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        entryTitle: 'First Page',
        entryNotes: 'Warm light theme',
        entryCategory: 'Published',
        entryConfirm: true
      });
    });
  });

  it('supports keyboard tab order and focus across close button, inputs, and submit button', async () => {
    render(
      <DyvixModal
        theme="Parchment"
        title="Sign In"
        preset="Login"
        animation={null}
      />
    );

    const closeBtn = await screen.findByRole('button', { name: 'Close modal' });
    const username = await screen.findByRole('textbox', { name: 'Username' });
    const password = await screen.findByLabelText('Password');
    const submitBtn = await screen.findByRole('button', { name: 'Submit' });

    const user = userEvent.setup();
    await waitFor(() => {
      expect(username).toHaveFocus();
    });

    await user.tab();
    expect(password).toHaveFocus();

    await user.tab();
    expect(submitBtn).toHaveFocus();

    await user.tab({ shift: true });
    expect(password).toHaveFocus();

    closeBtn.focus();
    expect(closeBtn).toHaveFocus();
    await user.tab();
    expect(username).toHaveFocus();
  });

  it('applies responsive width and mobile height constraints', async () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('max-width: 768px'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn()
    }));

    try {
      const { container } = render(
        <DyvixModal
          theme="Parchment"
          title="Mobile Modal"
          preset="Login"
          animation={null}
        />
      );

      await waitFor(() => {
        const form = container.querySelector(
          'form.dyvix-modal-parchment'
        ) as HTMLElement | null;
        expect(form).toBeInTheDocument();
        expect(form!.style.width).toBe('min(340px, 95vw, 95vh)');
        expect(form!.style.height).toBe('min(340px, 95vh)');
      });
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('supports DyvixSelect keyboard navigation and option selection in Parchment theme', async () => {
    const onSubmit = vi.fn();
    render(
      <DyvixModal
        theme="Parchment"
        title="Select Binding"
        animation={null}
        onSubmit={onSubmit}
        elements={[
          {
            type: 'd-select',
            placeholder: 'Choose binding',
            options: ['Linen', 'Leather', 'Stitch'],
            id: 'binding-select',
            name: 'binding',
            amount: 1
          }
        ]}
      />
    );

    const user = userEvent.setup();
    const input = await screen.findByRole('combobox', {
      name: 'Choose binding'
    });
    await user.click(input);
    await user.keyboard('{ArrowDown}{ArrowDown}');

    await waitFor(() => {
      const options = screen.getAllByRole('option');
      expect(options[1]).toHaveAttribute('data-active', 'true');
    });

    await user.keyboard('{Enter}');
    const submitBtn = screen.getByRole('button', { name: 'Submit' });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({ binding: 'Leather' });
    });
  });

  it('has no accessibility violations when open', async () => {
    render(
      <DyvixModal
        theme="Parchment"
        title="Accessible Form"
        elements={[
          {
            type: 'text',
            placeholder: 'Full Name',
            id: 'full-name',
            name: 'fullName',
            amount: 1
          },
          {
            type: 'email',
            placeholder: 'Email Address',
            validation: 'email',
            id: 'email-address',
            name: 'emailAddress',
            amount: 1
          },
          {
            type: 'radio',
            placeholder: 'Plan',
            options: ['Free', 'Pro'],
            id: 'plan-choice',
            name: 'planChoice',
            amount: 1
          },
          {
            type: 'checkbox',
            placeholder: 'Agree to terms',
            id: 'agree-terms',
            name: 'agreeTerms',
            amount: 1
          }
        ]}
      />
    );

    const dialog = await screen.findByRole('dialog', {
      name: 'Accessible Form'
    });
    const results = await axe(dialog);
    expect(results).toHaveNoViolations();
  });
});
