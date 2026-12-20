import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  defaultCommands,
  fetchCommand
} from '../src/components/command-menu/dependencies/defaultCommands';
import type {
  CommandContext,
  DyvixCommand
} from '../src/components/command-menu/dependencies/command-menu.types';

function createContext(commands: DyvixCommand[] = []): CommandContext {
  return {
    clearLogs: vi.fn(),
    printOutput: vi.fn(),
    commands
  };
}

function createResponse(
  body: string,
  contentType: string | null = 'text/plain',
  ok = true
) {
  return {
    ok,
    status: ok ? 200 : 500,
    statusText: ok ? 'OK' : 'Failed',
    headers: { get: vi.fn(() => contentType) },
    text: vi.fn(async () => body)
  } as unknown as Response;
}

async function executeFetch(args: string[], context = createContext()) {
  await fetchCommand.execute(args, context);
  return context;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('default command implementations', () => {
  it('prints all commands, including optional aliases and usage', () => {
    const printOutput = vi.fn();
    const context = createContext([
      { name: 'echo', description: 'Writes text', execute: vi.fn() },
      {
        name: 'list',
        description: 'Lists items',
        aliases: ['ls'],
        usage: 'list [path]',
        execute: vi.fn()
      },
      {
        name: 'empty',
        description: 'No optional values',
        aliases: [],
        usage: '',
        execute: vi.fn()
      }
    ]);
    context.printOutput = printOutput;

    defaultCommands[0]!.execute([], context);

    expect(printOutput).toHaveBeenNthCalledWith(
      1,
      '--- DYVIX COMMAND REGISTRY ---',
      'Log'
    );
    expect(printOutput).toHaveBeenCalledWith('echo - Writes text', 'Log');
    expect(printOutput).toHaveBeenCalledWith(
      'list [aliases: ls] - Lists items | Usage: list [path]',
      'Log'
    );
    expect(printOutput).toHaveBeenCalledWith(
      'empty - No optional values',
      'Log'
    );
  });

  it('clears logs', () => {
    const context = createContext();

    defaultCommands[1]!.execute([], context);

    expect(context.clearLogs).toHaveBeenCalledOnce();
  });

  it('prints a warning when echo receives no arguments and joins supplied text', () => {
    const context = createContext();

    defaultCommands[2]!.execute([], context);
    defaultCommands[2]!.execute(['hello', 'world'], context);

    expect(context.printOutput).toHaveBeenNthCalledWith(
      1,
      'Usage: echo [message]',
      'Warning'
    );
    expect(context.printOutput).toHaveBeenNthCalledWith(
      2,
      'hello world',
      'Log'
    );
  });

  it('prints the current local time', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-20T22:47:12'));
    try {
      const context = createContext();
      const time = new Date().toLocaleTimeString();

      defaultCommands[3]!.execute([], context);

      expect(context.printOutput).toHaveBeenCalledWith(
        `System Time: ${time}`,
        'Log'
      );
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('fetch command', () => {
  it('warns when no endpoint is provided and reports malformed URLs', async () => {
    const context = createContext();

    await executeFetch([], context);
    await executeFetch(['http://['], context);

    expect(context.printOutput).toHaveBeenNthCalledWith(
      1,
      "try 'fetch [url]' with a valid endpoint",
      'Warning'
    );
    expect(context.printOutput).toHaveBeenNthCalledWith(
      2,
      'Invalid URL: http://[',
      'Error'
    );
  });

  it.each([
    ['localhost:8080/path', 'http://localhost:8080/path'],
    ['127.0.0.1/api', 'http://127.0.0.1/api'],
    ['[::1]:4000', 'http://[::1]:4000/'],
    ['example.com/path', 'https://example.com/path'],
    ['https://example.com', 'https://example.com/'],
    ['HTTP://example.com', 'http://example.com/']
  ])('adds the expected scheme for %s', async (input, expectedUrl) => {
    const fetchMock = vi.fn(async () => createResponse('ok'));
    vi.stubGlobal('fetch', fetchMock);
    const context = createContext();

    await executeFetch([input], context);

    expect(fetchMock).toHaveBeenCalledWith(
      new URL(expectedUrl),
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
  });

  it('prints HTTP status and does not display binary content', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => createResponse('', 'image/png', false))
    );
    const context = createContext();

    await executeFetch(['example.com/image.png'], context);

    expect(context.printOutput).toHaveBeenCalledWith(
      'HTTP 500 Failed',
      'Error'
    );
    expect(context.printOutput).toHaveBeenCalledWith(
      'image/png (binary content not displayed)'
    );
  });

  it('pretty prints JSON responses and handles malformed JSON as text', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(
          createResponse('{"ok":true}', 'application/json')
        )
        .mockResolvedValueOnce(createResponse('{broken', 'application/json'))
    );
    const context = createContext();

    await executeFetch(['example.com/json'], context);
    await executeFetch(['example.com/broken'], context);

    expect(context.printOutput).toHaveBeenCalledWith('{\n  "ok": true\n}');
    expect(context.printOutput).toHaveBeenCalledWith('{broken');
  });

  it('handles empty bodies and truncates long responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(createResponse(''))
        .mockResolvedValueOnce(createResponse('x'.repeat(1201)))
    );
    const context = createContext();

    await executeFetch(['example.com/empty'], context);
    await executeFetch(['example.com/long'], context);

    expect(context.printOutput).toHaveBeenCalledWith('(empty response body)');
    expect(context.printOutput).toHaveBeenCalledWith(
      `${'x'.repeat(1200)}\n... [response truncated for length]`
    );
  });

  it('prints different messages for request failures', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('network'))
      .mockRejectedValueOnce(new Error('server error'))
      .mockRejectedValueOnce('unknown');
    vi.stubGlobal('fetch', fetchMock);
    const context = createContext();

    await executeFetch(['example.com/type-error'], context);
    await executeFetch(['example.com/error'], context);
    await executeFetch(['example.com/unknown'], context);

    expect(context.printOutput).toHaveBeenCalledWith(
      'Request failed. This is usually a network problem or a CORS block: the server must allow this origin.',
      'Error'
    );
    expect(context.printOutput).toHaveBeenCalledWith(
      'Failed to fetch: server error',
      'Error'
    );
    expect(context.printOutput).toHaveBeenCalledWith(
      'Failed to fetch: Unknown error',
      'Error'
    );
  });

  it('reports an aborted request after the timeout', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: URL, options: { signal: AbortSignal }) =>
          new Promise<Response>((_resolve, reject) => {
            options.signal.addEventListener('abort', () => {
              reject(new DOMException('Aborted', 'AbortError'));
            });
          })
      )
    );
    const context = createContext();
    const request = executeFetch(['example.com/slow'], context);

    await vi.advanceTimersByTimeAsync(10_000);
    await request;

    expect(context.printOutput).toHaveBeenCalledWith(
      'Timed out after 10s',
      'Error'
    );
  });
});
