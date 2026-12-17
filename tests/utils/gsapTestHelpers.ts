import React from 'react';
import { vi } from 'vitest';

const tween = {
  pause: vi.fn(),
  play: vi.fn(),
  kill: vi.fn()
};

const timeline = {
  fromTo: vi.fn().mockReturnThis(),
  to: vi.fn().mockReturnThis(),
  set: vi.fn().mockReturnThis(),
  kill: vi.fn()
};

export const gsapMock = {
  set: vi.fn(),
  fromTo: vi.fn(() => tween),
  to: vi.fn(() => tween),
  killTweensOf: vi.fn(),
  timeline: vi.fn(() => timeline)
};

export const gsap = gsapMock;

type UseGSAPOptions = { dependencies?: unknown[] } | unknown[];

export function useGSAPMock(
  callback: () => void | (() => void),
  options?: UseGSAPOptions
) {
  const dependencies = Array.isArray(options)
    ? options
    : (options?.dependencies ?? []);

  React.useEffect(() => callback(), dependencies);
}
