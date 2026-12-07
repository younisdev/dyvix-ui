import { render, waitFor } from '@testing-library/react';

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
