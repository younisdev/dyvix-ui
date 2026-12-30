import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GuardStatus } from '../src/utils/DyvixGuard';
import { ValidateAndLoadJSON } from '../src/utils/Smart Json Caching/SJCManager';
import { Validatebtn } from '../src/components/button/validation';
import { ValidateCommandMenu } from '../src/components/command-menu/validation';
import type { DyvixCommand } from '../src/components/command-menu/dependencies/command-menu.types';
import { Validatefile } from '../src/components/file/validation';
import { Validateinput } from '../src/components/input/validation';
import { Validatelbl } from '../src/components/label/validation';
import { ValidateSelect } from '../src/components/select/validation';
import { ValidateTable } from '../src/components/table/validation';
import {
  ValidateContainer,
  ValidateToast
} from '../src/components/toast/validation';
import { ValidateSkeleton } from '../src/components/skeleton/validation';

vi.mock('../src/utils/Smart Json Caching/SJCManager', () => ({
  ValidateAndLoadJSON: vi.fn()
}));

const cacheMock = vi.mocked(ValidateAndLoadJSON);

function configureCache(
  results: Record<string, { status: boolean; config?: Record<string, unknown> }>
) {
  cacheMock.mockImplementation(async (_mapping, key, _callback, utilityKey) => {
    const result = results[utilityKey] ?? { status: true };
    const defaultConfig =
      utilityKey === 'theme'
        ? {
            theme: result.status ? { key, 'default-animation': 'fade' } : null
          }
        : { [utilityKey]: result.status ? { key } : null };
    return {
      status: result.status,
      config: result.config ?? defaultConfig
    };
  });
}

const setState = vi.fn();
const validCommand: DyvixCommand = {
  name: 'hello',
  description: 'Says hello',
  execute: vi.fn()
};

describe('component validators', () => {
  beforeEach(() => {
    cacheMock.mockReset();
    setState.mockClear();
    configureCache({});
  });

  describe('ValidateCommandMenu', () => {
    it('normalizes theme and animation before loading their config', async () => {
      const result = await ValidateCommandMenu(
        [validCommand],
        '  ZOOM ' as never,
        '  neon ' as never,
        setState,
        'instance'
      );

      expect(result).toEqual({ status: GuardStatus.Success });
      expect(cacheMock.mock.calls[0]?.[1]).toBe('Neon');
      expect(cacheMock.mock.calls[1]?.[1]).toBe('zoom');
    });

    it('uses the selected theme default animation when animation is omitted', async () => {
      configureCache({
        theme: {
          status: true,
          config: { theme: { 'default-animation': 'slide' } }
        },
        animation: { status: true }
      });

      await ValidateCommandMenu(undefined, undefined, 'Neon', setState, null);

      expect(cacheMock.mock.calls[1]?.[1]).toBe('slide');
    });

    it('accepts omitted and empty command registries', async () => {
      expect(
        await ValidateCommandMenu(
          undefined,
          undefined,
          undefined,
          setState,
          null
        )
      ).toEqual({ status: GuardStatus.Success });
      expect(
        await ValidateCommandMenu([], undefined, undefined, setState, null)
      ).toEqual({ status: GuardStatus.Success });
    });

    it('rejects invalid animations', async () => {
      configureCache({ animation: { status: false } });

      await expect(
        ValidateCommandMenu(
          undefined,
          'unknown' as never,
          undefined,
          setState,
          null
        )
      ).resolves.toEqual({
        status: GuardStatus.Error,
        error: 'Please provide a valid animation.'
      });
    });

    it('rejects a non-array command registry', async () => {
      await expect(
        ValidateCommandMenu(
          {} as DyvixCommand[],
          undefined,
          undefined,
          setState,
          null
        )
      ).resolves.toEqual({
        status: GuardStatus.Error,
        error: 'Command registry expects an array of command objects.'
      });
    });

    it('rejects duplicate command names', async () => {
      await expect(
        ValidateCommandMenu(
          [validCommand, { ...validCommand }],
          undefined,
          undefined,
          setState,
          null
        )
      ).resolves.toMatchObject({
        status: GuardStatus.Error,
        error: expect.stringContaining('conflict on "hello"')
      });
    });

    it('rejects aliases that conflict with another command name', async () => {
      await expect(
        ValidateCommandMenu(
          [
            { ...validCommand, aliases: ['next'] },
            { ...validCommand, name: 'next' }
          ],
          undefined,
          undefined,
          setState,
          null
        )
      ).resolves.toMatchObject({
        status: GuardStatus.Error,
        error: expect.stringContaining('conflict on "next"')
      });
    });

    it('rejects repeated aliases', async () => {
      await expect(
        ValidateCommandMenu(
          [
            { ...validCommand, aliases: ['same'] },
            { ...validCommand, name: 'other', aliases: ['same'] }
          ],
          undefined,
          undefined,
          setState,
          null
        )
      ).resolves.toMatchObject({
        status: GuardStatus.Error,
        error: expect.stringContaining('conflict on alias "same"')
      });
    });

    it.each([
      [{ description: 1 }, 'Command descriptions must be provided as string.'],
      [{ usage: 1 }, 'Command usage must be provided as string.'],
      [
        { execute: 'not a function' },
        'Command execute prop must be provided as function.'
      ]
    ])('rejects malformed command fields', async (patch, error) => {
      await expect(
        ValidateCommandMenu(
          [{ ...validCommand, ...patch } as unknown as DyvixCommand],
          undefined,
          undefined,
          setState,
          null
        )
      ).resolves.toEqual({ status: GuardStatus.Error, error });
    });
  });

  describe('ValidateContainer', () => {
    it('accepts valid settings and normalizes lookup keys', async () => {
      await expect(
        ValidateContainer(
          ' TOP-RIGHT ' as never,
          5,
          1000,
          ' FADE ' as never,
          setState,
          null
        )
      ).resolves.toEqual({ status: GuardStatus.Success });

      expect(cacheMock.mock.calls[0]?.[1]).toBe('fade');
      expect(cacheMock.mock.calls[1]?.[1]).toBe('top-right');
    });

    it('allows omitted animation and position when those values are not cached', async () => {
      configureCache({
        animation: { status: false },
        position: { status: false }
      });

      await expect(
        ValidateContainer(undefined, 1, 1000, null, setState, null)
      ).resolves.toEqual({ status: GuardStatus.Success });
    });

    it('rejects an invalid animation or position', async () => {
      configureCache({ animation: { status: false } });
      await expect(
        ValidateContainer(
          undefined,
          1,
          1000,
          'invalid' as never,
          setState,
          null
        )
      ).resolves.toMatchObject({
        status: GuardStatus.Error,
        error: expect.stringContaining('animation')
      });

      configureCache({ position: { status: false } });
      await expect(
        ValidateContainer(
          'invalid' as never,
          1,
          1000,
          undefined,
          setState,
          null
        )
      ).resolves.toMatchObject({
        status: GuardStatus.Error,
        error: expect.stringContaining('position')
      });
    });

    it.each([undefined, 0, -1])(
      'rejects invalid duration %s',
      async (duration) => {
        await expect(
          ValidateContainer(
            undefined,
            1,
            duration as number,
            undefined,
            setState,
            null
          )
        ).resolves.toMatchObject({
          status: GuardStatus.Error,
          error: 'Please provide a valid duration that is greater than 0.'
        });
      }
    );

    it.each([0, -1, 11])(
      'rejects invalid segment count %s',
      async (segments) => {
        await expect(
          ValidateContainer(
            undefined,
            segments,
            1000,
            undefined,
            setState,
            null
          )
        ).resolves.toMatchObject({
          status: GuardStatus.Error,
          error: 'Please provide a segment between 1 and 10.'
        });
      }
    );
  });

  describe('ValidateToast', () => {
    it('accepts a valid toast type', async () => {
      await expect(ValidateToast('Success', setState, null)).resolves.toEqual({
        status: GuardStatus.Success
      });
      expect(cacheMock.mock.calls[0]?.[1]).toBe('Success');
    });

    it('allows omitted types and rejects invalid types', async () => {
      configureCache({ type: { status: false } });
      await expect(ValidateToast(undefined, setState, null)).resolves.toEqual({
        status: GuardStatus.Success
      });
      await expect(
        ValidateToast('Missing' as never, setState, null)
      ).resolves.toEqual({
        status: GuardStatus.Error,
        error: 'Please provide a valid toast type.'
      });
    });
  });

  describe('shared animation and theme validators', () => {
    it.each([
      ['button', Validatebtn],
      ['file', Validatefile]
    ])(
      '%s validator checks animation before theme',
      async (_name, validate) => {
        configureCache({ animation: { status: false } });
        await expect(
          validate('missing' as never, undefined, setState, null)
        ).resolves.toMatchObject({
          status: GuardStatus.Error,
          error: 'Please provide a valid animation.'
        });

        configureCache({ theme: { status: false } });
        await expect(
          validate(undefined, 'Unknown' as never, setState, null)
        ).resolves.toMatchObject({
          status: GuardStatus.Error,
          error: 'Please provide a valid theme.'
        });
      }
    );

    it('uses the button theme default animation and allows omitted values', async () => {
      configureCache({
        theme: {
          status: true,
          config: { theme: { 'default-animation': 'FADE' } }
        }
      });

      await expect(
        Validatebtn(undefined, 'Neon' as never, setState, null)
      ).resolves.toEqual({ status: GuardStatus.Success });
      expect(cacheMock.mock.calls[1]?.[1]).toBe('FADE');

      configureCache({
        theme: { status: false },
        animation: { status: false }
      });
      await expect(Validatebtn(null, null, setState, null)).resolves.toEqual({
        status: GuardStatus.Success
      });
    });
  });

  describe('Validateinput', () => {
    it('validates animation, input type, and theme', async () => {
      configureCache({ animation: { status: false } });
      await expect(
        Validateinput('missing' as never, undefined, 'text', setState, null)
      ).resolves.toMatchObject({
        status: GuardStatus.Error,
        error: expect.stringContaining('animation')
      });

      configureCache({ type: { status: false } });
      await expect(
        Validateinput(undefined, undefined, 'missing' as never, setState, null)
      ).resolves.toEqual({
        status: GuardStatus.Error,
        error: 'Please provide a valid type.'
      });

      configureCache({ theme: { status: false } });
      await expect(
        Validateinput(undefined, 'Unknown' as never, 'text', setState, null)
      ).resolves.toEqual({
        status: GuardStatus.Error,
        error: 'Please provide a valid theme.'
      });
    });

    it('normalizes type and permits empty optional animation and theme', async () => {
      await expect(
        Validateinput(undefined, undefined, ' TEXT ' as never, setState, null)
      ).resolves.toEqual({ status: GuardStatus.Success });
      expect(cacheMock.mock.calls.find((call) => call[3] === 'type')?.[1]).toBe(
        'text'
      );
    });
  });

  describe('Validatelbl', () => {
    it('uses the theme default animation and normalizes it', async () => {
      configureCache({
        theme: {
          status: true,
          config: { theme: { 'default-animation': 'FADE' } }
        }
      });

      await expect(
        Validatelbl(undefined, 'Neon' as never, setState, null)
      ).resolves.toEqual({ status: GuardStatus.Success });
      expect(cacheMock.mock.calls[1]?.[1]).toBe('fade');
    });

    it('rejects invalid animation and theme while accepting omitted values', async () => {
      configureCache({ animation: { status: false } });
      await expect(
        Validatelbl('missing' as never, undefined, setState, null)
      ).resolves.toMatchObject({
        status: GuardStatus.Error,
        error: expect.stringContaining('animation')
      });

      configureCache({ theme: { status: false } });
      await expect(
        Validatelbl(undefined, 'Unknown' as never, setState, null)
      ).resolves.toMatchObject({
        status: GuardStatus.Error,
        error: expect.stringContaining('theme')
      });

      configureCache({
        theme: { status: false },
        animation: { status: false }
      });
      await expect(Validatelbl(null, null, setState, null)).resolves.toEqual({
        status: GuardStatus.Success
      });
    });
  });

  describe('ValidateSelect', () => {
    it('validates the animation, elements array, and select type', async () => {
      configureCache({ animation: { status: false } });
      await expect(
        ValidateSelect([], 'select', 'missing', null, setState, 1)
      ).resolves.toMatchObject({
        status: GuardStatus.Error,
        error: expect.stringContaining('animation')
      });

      configureCache({});
      await expect(
        ValidateSelect({} as string[], 'select', null, null, setState, 1)
      ).resolves.toEqual({
        status: GuardStatus.Error,
        error: 'Elements should be included as an array.'
      });
      await expect(
        ValidateSelect([], 'invalid', null, null, setState, 1)
      ).resolves.toEqual({
        status: GuardStatus.Error,
        error: 'Please provide a valid select type.'
      });
    });

    it('accepts supported types and uses a theme default animation', async () => {
      configureCache({
        theme: {
          status: true,
          config: { theme: { 'default-animation': 'fade' } }
        }
      });

      await expect(
        ValidateSelect(['item'], 'autocomplete', null, 'Neon', setState, 1)
      ).resolves.toEqual({ status: GuardStatus.Success });
      expect(cacheMock.mock.calls[1]?.[1]).toBe('fade');
    });
  });

  describe('ValidateTable', () => {
    it('validates config-mode columns and data', async () => {
      const validColumns = [{ key: 'name', label: 'Name' }];
      const validRows = [{ name: 'Ada' }];

      await expect(
        ValidateTable(null, null, null, undefined, validRows, setState, 1)
      ).resolves.toMatchObject({
        status: GuardStatus.Error,
        error: expect.stringContaining('columns')
      });
      await expect(
        ValidateTable(null, null, null, validColumns, undefined, setState, 1)
      ).resolves.toMatchObject({
        status: GuardStatus.Error,
        error: expect.stringContaining('data')
      });
      await expect(
        ValidateTable(null, null, null, validColumns, [], setState, 1)
      ).resolves.toEqual({
        status: GuardStatus.Error,
        error: 'data prop cannot be empty.'
      });
      await expect(
        ValidateTable(
          null,
          null,
          null,
          validColumns,
          [null] as never,
          setState,
          1
        )
      ).resolves.toEqual({
        status: GuardStatus.Error,
        error: 'All data entries must be valid objects.'
      });
      await expect(
        ValidateTable(null, null, null, validColumns, [{ id: 1 }], setState, 1)
      ).resolves.toEqual({
        status: GuardStatus.Error,
        error: 'data keys do not match column keys.'
      });
      await expect(
        ValidateTable(null, null, null, validColumns, validRows, setState, 1)
      ).resolves.toEqual({ status: GuardStatus.Success });
    });

    it('rejects malformed or duplicate columns and skips validation for children', async () => {
      await expect(
        ValidateTable(
          null,
          null,
          null,
          [{ key: 'name', sortable: 'yes' }] as never,
          [],
          setState,
          1
        )
      ).resolves.toEqual({
        status: GuardStatus.Error,
        error: 'All column entries must be objects containing a unique key.'
      });
      await expect(
        ValidateTable(
          null,
          null,
          null,
          [
            { key: 'name', label: 'Name' },
            { key: 'name', label: 'Duplicate' }
          ],
          [{ name: 'Ada' }],
          setState,
          1
        )
      ).resolves.toEqual({
        status: GuardStatus.Error,
        error: 'The column key "name" must be unique.'
      });
      await expect(
        ValidateTable(null, null, 'children', undefined, undefined, setState, 1)
      ).resolves.toEqual({ status: GuardStatus.Success });
    });

    it('rejects an invalid animation and accepts skipped duplicate keys', async () => {
      configureCache({ animation: { status: false } });
      await expect(
        ValidateTable(
          'missing',
          null,
          'children',
          undefined,
          undefined,
          setState,
          1
        )
      ).resolves.toMatchObject({
        status: GuardStatus.Error,
        error: 'Please provide a valid animation.'
      });

      configureCache({});
      await expect(
        ValidateTable(
          null,
          null,
          null,
          [
            { key: '', label: 'First' },
            { key: '', label: 'Second' }
          ],
          [{ '': 1 }, { '': 2 }],
          setState,
          1
        )
      ).resolves.toEqual({ status: GuardStatus.Success });
    });
  });
  describe('skeleton animation validator', () => {
    it('validator checks skeleton animation', async () => {
      configureCache({ animation: { status: false } });
      await expect(
        ValidateSkeleton('missing' as never, setState, null)
      ).resolves.toMatchObject({
        status: GuardStatus.Error,
        error: 'Please provide a valid animation.'
      });
    });
    it('normalizes animation before loading their config', async () => {
      const result = await ValidateSkeleton(
        '  ZOOM ' as never,
        setState,
        'instance'
      );

      expect(result).toEqual({ status: GuardStatus.Success });
      expect(cacheMock.mock.calls[0]?.[1]).toBe('zoom');
    });
  });
});
