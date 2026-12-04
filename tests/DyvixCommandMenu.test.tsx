import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { DyvixCommandMenu } from '../src';
import userEvent from '@testing-library/user-event';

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

vi.mock('../src/components/command-menu/validation', () => ({
  ValidateCommandMenu: vi.fn(
    async (_commands, _animation, theme, setConfig) => {
      setConfig({
        theme: theme
          ? { class: `dyvix-command-menu-${theme.toLowerCase()}` }
          : null,
        animation: { 'default-duration': 0.3, ease: 'power2.out' }
      });
      return { status: 'ok' };
    }
  )
}));

describe('DyvixCommandMenu Test', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders default header and welcome messages', () => {
    render(<DyvixCommandMenu />);

    expect(screen.getByText('Console')).toBeInTheDocument();
    expect(screen.getByText('Welcome to Dyvix UI Console')).toBeInTheDocument();
    expect(
      screen.getByText('Type "help" to see available commands.')
    ).toBeInTheDocument();
  });

  it('renders custom headerText and null welcome messages', () => {
    const headerTxt = 'System Debug';

    render(<DyvixCommandMenu headerText={headerTxt} welcomeMessage={null} />);

    expect(screen.getByText(headerTxt)).toBeInTheDocument();
    expect(
      screen.queryByText('Welcome to Dyvix UI Console')
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('Type "help" to see available commands.')
    ).not.toBeInTheDocument();
  });

  it('execute a custom command and clear input on Enter', async () => {
    const user = userEvent.setup();
    const args = ['Admin'];
    const executeSpy = vi.fn((args: string[]) => `Hello, ${args.join(' ')}`);

    render(
      <DyvixCommandMenu
        welcomeMessage={null}
        commands={[
          {
            name: 'greet',
            description: 'Greets a user',
            aliases: ['hi'],
            execute: executeSpy
          }
        ]}
      />
    );

    const input = screen.getByRole('textbox');
    await user.type(input, `hi ${args.join(' ')}{Enter}`);

    expect(input).toHaveValue('');
    expect(executeSpy).toHaveBeenCalledExactlyOnceWith(
      args,
      expect.objectContaining({
        clearLogs: expect.any(Function),
        printOutput: expect.any(Function)
      })
    );

    await waitFor(() => {
      expect(screen.getByText(`Hello, ${args.join(' ')}`)).toBeInTheDocument();
    });
  });

  it('logs an error when an unkown command is entered', async () => {
    const user = userEvent.setup();

    render(<DyvixCommandMenu />);

    const input = screen.getByRole('textbox');

    await user.type(input, 'doesnotexist{Enter}');

    await waitFor(() => {
      expect(
        screen.getByText('Unknown command: doesnotexist')
      ).toBeInTheDocument();
    });
  });

  it('clears existing logs when clear command is run', async () => {
    const user = userEvent.setup();

    render(
      <DyvixCommandMenu
        commands={[
          {
            name: 'ping',
            description: 'Replies pong.',
            execute: (_, context) => context.printOutput('pong')
          }
        ]}
      />
    );

    const input = screen.getByRole('textbox');

    await user.type(input, `ping{Enter}`);

    await waitFor(() => {
      expect(screen.getByText('pong')).toBeInTheDocument();
    });

    await user.type(input, `clear{Enter}`);

    await waitFor(() => {
      expect(screen.queryByText('ping')).not.toBeInTheDocument();
      expect(screen.queryByText('pong')).not.toBeInTheDocument();
      expect(screen.queryByText('clear')).not.toBeInTheDocument();
    });
  });

  it('applies background, color, and CSS variable overrides to wrapper', async () => {
    const { container } = render(
      <DyvixCommandMenu
        background="#111827"
        color="#f9fafb"
        overrides={{ '--dyvix-command-menu-border-radius': '8px' }}
      />
    );
    await waitFor(() => {
      const wrapper = container.querySelector('.dyvix-command-menu-wrapper');
      expect(wrapper).toBeInTheDocument();
      expect(wrapper).toHaveStyle({
        '--dyvix-command-menu-bg': '#111827',
        '--dyvix-command-menu-color': '#f9fafb',
        '--dyvix-command-menu-border-radius': '8px'
      });
    });
  });

  it('trigger render of command menu with a custom key when showOnRender is false', async () => {
    const user = userEvent.setup();

    render(<DyvixCommandMenu triggerKey={'-'} showOnRender={false} />);

    await user.keyboard('{-}');
    expect(screen.getByText('Console')).toBeInTheDocument();
  });

  it('checks if the command menu responds to triggerkey when input is focused', async () => {
    const user = userEvent.setup();

    render(<DyvixCommandMenu triggerKey={'-'} showOnRender={true} />);
    const input = screen.getByRole('textbox');

    expect(input).toHaveFocus();
    await user.keyboard('{-}');
    expect(input).toHaveValue('-');
    expect(screen.getByText('Console')).toBeInTheDocument();
  });

  it('focuses and activates the close button with Enter', async () => {
    const user = userEvent.setup();

    render(<DyvixCommandMenu />);

    const closeButton = screen.getByRole('button', { name: 'X' });
    closeButton.focus();
    expect(closeButton).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(closeButton).toBeInTheDocument();
  });
});
