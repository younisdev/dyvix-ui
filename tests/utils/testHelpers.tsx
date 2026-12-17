import { render, waitFor } from '@testing-library/react';
import type { MockInstance } from 'vitest';
import type { ValidateAndLoadJSON } from '../../src/utils/Smart Json Caching/SJCManager';

interface MockAnimationAndThemeOptions {
  defaultAnimation?: string;
  animation?: Record<string, unknown>;
}

export function createMockAnimationAndThemeConfig(
  component: string,
  theme: string | null | undefined,
  options: MockAnimationAndThemeOptions = {}
) {
  return {
    theme: theme
      ? {
          class: `dyvix-${component.toLowerCase()}-${theme.toLowerCase()}`,
          'default-animation': options.defaultAnimation ?? 'fade'
        }
      : null,
    animation: {
      'default-duration': 0.3,
      ease: 'power2.out',
      ...options.animation
    }
  };
}

export function mockAnimationAndThemeConfig(
  validateAndLoad: MockInstance<typeof ValidateAndLoadJSON>,
  component: string,
  options: MockAnimationAndThemeOptions = {}
) {
  validateAndLoad.mockImplementation(
    async (_cacheMap, key, callback, utilityKey) => {
      const generatedConfig = createMockAnimationAndThemeConfig(
        component,
        key,
        options
      );
      const config =
        utilityKey === 'theme'
          ? { theme: generatedConfig.theme }
          : utilityKey === 'animation' && key
            ? { animation: generatedConfig.animation }
            : {};
      callback((previous) => ({ ...previous, ...config }));
      return { status: Boolean(key), config };
    }
  );
}

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function expectErrorTransaction(
  ui: React.ReactElement,
  awaitedError: string | RegExp,
  reverse: boolean = false
) {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  const { container, unmount } = render(ui);

  const matcher =
    awaitedError instanceof RegExp
      ? awaitedError
      : new RegExp(escapeRegex(awaitedError), 'i');

  try {
    if (reverse) {
      await waitFor(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
        const matched = errorSpy.mock.calls.some((args) =>
          args.some((arg) => typeof arg === 'string' && matcher.test(arg))
        );
        expect(matched).toBe(false);
      });
    } else {
      await waitFor(async () => {
        expect(errorSpy).toHaveBeenCalledWith(expect.stringMatching(matcher));
      });
    }
  } finally {
    errorSpy.mockRestore();
  }

  return { container, unmount };
}

export async function InterceptAnyError(
  ui: React.ReactElement,
  reverse: boolean = false
) {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  const { container, unmount } = render(ui);

  let errors: unknown[][] = [];

  try {
    if (reverse) {
      await waitFor(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(errorSpy.mock.calls).toHaveLength(0);
      });
    } else {
      await waitFor(() => {
        expect(errorSpy).toHaveBeenCalled();
        errors = [...errorSpy.mock.calls];
      });
    }
  } finally {
    errorSpy.mockRestore();
  }

  return { container, unmount, errors };
}
