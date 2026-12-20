import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DyvixCommandMenu } from '../src';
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

vi.mock('../src/components/command-menu/validation', () => ({
  ValidateCommandMenu: vi.fn(
    async (_commands, _animation, theme, setConfig) => {
      setConfig(createMockAnimationAndThemeConfig('Command-Menu', theme));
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

  it('prints command results and reports synchronous and asynchronous errors', async () => {
    const user = userEvent.setup();

    render(
      <DyvixCommandMenu
        commands={[
          {
            name: 'result',
            description: 'Returns a value',
            execute: () => 'done'
          },
          {
            name: 'async',
            description: 'Returns asynchronously',
            execute: async () => 'async done'
          },
          {
            name: 'throw',
            description: 'Throws synchronously',
            execute: () => {
              throw new Error('sync failure');
            }
          },
          {
            name: 'reject',
            description: 'Rejects asynchronously',
            execute: async () => {
              throw new Error('async failure');
            }
          }
        ]}
      />
    );

    const input = screen.getByRole('textbox');
    await user.type(input, 'result{Enter}');
    expect(await screen.findByText('done')).toBeInTheDocument();

    await user.type(input, 'async{Enter}');
    expect(await screen.findByText('async done')).toBeInTheDocument();

    await user.type(input, 'throw{Enter}');
    expect(
      await screen.findByText(/Command error: Error: sync failure/)
    ).toBeInTheDocument();

    await user.type(input, 'reject{Enter}');
    expect(
      await screen.findByText(/Command error: Error: async failure/)
    ).toBeInTheDocument();
  });

  it('captures console output and global errors as command-menu logs', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const { unmount } = render(<DyvixCommandMenu />);

    console.log('captured', { ok: true });
    window.dispatchEvent(
      new ErrorEvent('error', {
        message: 'window failure',
        filename: 'app.js',
        lineno: 2,
        colno: 3
      })
    );
    const rejection = Object.assign(new Event('unhandledrejection'), {
      reason: new Error('promise failure')
    });
    window.dispatchEvent(rejection);

    expect(await screen.findByText('captured {"ok":true}')).toBeInTheDocument();
    expect(
      await screen.findByText('[CRASH] window failure (app.js:2:3)')
    ).toBeInTheDocument();
    expect(
      await screen.findByText('[UNHANDLED REJECTION] promise failure')
    ).toBeInTheDocument();

    unmount();
    expect(logSpy).toHaveBeenCalledWith('captured', { ok: true });
    logSpy.mockRestore();
  });

  it('drags the command menu when enabled and leaves it fixed when disabled', () => {
    const { container, rerender } = render(<DyvixCommandMenu />);
    const wrapper = container.querySelector(
      '.dyvix-command-menu-wrapper'
    ) as HTMLDivElement;
    const header = container.querySelector(
      '.dyvix-command-menu-header'
    ) as HTMLHeadingElement;

    fireEvent.mouseDown(header, { clientX: 20, clientY: 30 });
    fireEvent.mouseMove(window, { clientX: 70, clientY: 90 });
    expect(wrapper.style.left).toBe('50px');
    expect(wrapper.style.top).toBe('60px');
    fireEvent.mouseUp(window);

    rerender(<DyvixCommandMenu draggable={false} />);
    const fixedHeader = container.querySelector(
      '.dyvix-command-menu-header'
    ) as HTMLHeadingElement;
    fireEvent.mouseDown(fixedHeader, { clientX: 10, clientY: 10 });
    fireEvent.mouseMove(window, { clientX: 100, clientY: 100 });
    expect(wrapper.style.left).toBe('50px');
    expect(wrapper.style.top).toBe('60px');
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
    await waitFor(() => expect(input).toHaveFocus());
    await user.keyboard('{-}');
    expect(input).toHaveValue('-');
    expect(screen.getByText('Console')).toBeInTheDocument();
  });

  it('focuses and activates the close button with Enter', async () => {
    const user = userEvent.setup();

    render(<DyvixCommandMenu />);

    const closeButton = screen.getByRole('button', { name: 'Close console' });
    closeButton.focus();
    expect(closeButton).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(closeButton).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    render(<DyvixCommandMenu />);

    const menu = document.querySelector(
      '.dyvix-command-menu-wrapper'
    ) as HTMLElement;
    const results = await axe(menu);
    expect(results).toHaveNoViolations();
  });
});
