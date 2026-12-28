import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  DyvixModal,
  type DyvixModalElements,
  type DyvixModalStep
} from '../src';
import { expectErrorTransaction, InterceptAnyError } from './utils/testHelpers';
import presetList from '../src/components/modal/dependencies/presets.json';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';

vi.mock('gsap', async () => ({
  default: (await import('./utils/gsapTestHelpers')).gsapMock,
  gsap: (await import('./utils/gsapTestHelpers')).gsapMock
}));

vi.mock('@gsap/react', async () => ({
  useGSAP: (await import('./utils/gsapTestHelpers')).useGSAPMock
}));

describe('DyvixModal Test', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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

  it('logs an error when title is missing', async () => {
    await expectErrorTransaction(
      // @ts-expect-error testing missing required title prop
      <DyvixModal
        elements={[
          {
            type: 'text',
            placeholder: ['First Name', 'Last Name'],
            id: 'name',
            name: ['firstName', 'Last Name'],
            amount: 2
          }
        ]}
      />,
      '[Dyvix UI] - Please provide a title'
    );
  });

  it('renders title header correctly', async () => {
    const headerText = 'Test';

    const { container } = await expectErrorTransaction(
      <DyvixModal title={headerText} preset="Login" />,
      '[Dyvix UI] - Please provide a title',
      true
    );

    await waitFor(() => {
      const header = container.querySelector('.dyvix-modal-header');
      expect(header).toBeInTheDocument();
      expect(header).toHaveTextContent(headerText);
    });
  });

  // preset test
  it.each(presetList)('$preset is valid preset', async (presetItem) => {
    await InterceptAnyError(
      <DyvixModal
        // @ts-expect-error testing preset is valid
        elements={presetItem.fields}
        title={presetItem['default-title']}
      />,
      true
    );
  });

  // General Elements test
  it.each([
    {
      name: 'placeholder length mismatches amount',
      elements: [
        {
          type: 'text' as const,
          placeholder: ['First Name'],
          id: 'name',
          name: ['firstName', 'Last Name'],
          amount: 2
        }
      ],
      expectedError:
        '[Dyvix UI] - Element placeholder should be provided as an array of the same length as the provided amount.'
    },
    {
      name: 'name length mismatches amount',
      elements: [
        {
          type: 'text' as const,
          placeholder: ['First Name', 'Last Name'],
          id: 'name',
          name: ['firstName'],
          amount: 2
        }
      ],
      expectedError:
        '[Dyvix UI] - Element name should be provided as an array of the same length as the provided amount.'
    },
    {
      name: 'amount exceeds max of 3',
      elements: [
        {
          type: 'text' as const,
          placeholder: ['1', '2', '3', '4'],
          id: 'name',
          name: ['n1', 'n2', 'n3', 'n4'],
          amount: 4
        }
      ],
      expectedError: '[Dyvix UI] - Element amount should be between 1 and 3'
    },
    {
      name: 'amount is less than 1',
      elements: [
        {
          type: 'text' as const,
          placeholder: ['1'],
          id: 'name',
          name: ['n1'],
          amount: 0
        }
      ],
      expectedError: '[Dyvix UI] - Element amount should be between 1 and 3'
    }
  ])('logs error when $name', async ({ elements, expectedError }) => {
    await expectErrorTransaction(
      <DyvixModal title="Test" elements={elements} />,
      expectedError
    );
  });

  it.each([1, 3])('accepts amount of %i', async (amount) => {
    const fill = (p: string) =>
      Array.from({ length: amount }, (_, i) => `${p}${i}`);
    const { errors } = await InterceptAnyError(
      <DyvixModal
        title="Test"
        elements={[
          {
            type: 'text',
            id: 'name',
            amount,
            placeholder: fill('p'),
            name: fill('n')
          }
        ]}
      />,
      true
    );
    expect(errors).toHaveLength(0);
  });

  // Specific Elements Test
  type ElementCase = {
    label: string;
    base_element: 'input' | 'textarea' | 'select' | 'DyvixSelect' | 'DyvixFile';
    elements: DyvixModalElements[];
  };

  const elementCases: ElementCase[] = [
    {
      label: 'text',
      base_element: 'input',
      elements: [
        {
          type: 'text',
          placeholder: ['First Name', 'Last Name'],
          id: 'name',
          name: ['firstName', 'Last Name'],
          amount: 2
        }
      ]
    },
    {
      label: 'textarea',
      base_element: 'textarea',
      elements: [
        {
          type: 'textarea',
          placeholder: ['First Name', 'Last Name'],
          id: 'name',
          name: ['firstName', 'Last Name'],
          amount: 2
        }
      ]
    },
    {
      label: 'select',
      base_element: 'select',
      elements: [
        {
          type: 'select',
          placeholder: 'First Name',
          id: 'name',
          name: 'firstName',
          options: ['Nan1', 'Nan2', 'Test select'],
          amount: 1
        }
      ]
    },
    {
      label: 'd-select',
      base_element: 'DyvixSelect',
      elements: [
        {
          type: 'd-select',
          placeholder: 'First Name',
          id: 'name',
          name: 'firstName',
          options: ['Test Nan', 'Nan2', 'Test select'],
          amount: 1
        }
      ]
    },
    {
      label: 'checkbox',
      base_element: 'input',
      elements: [
        {
          type: 'checkbox',
          placeholder: ['First Name', 'Last Name'],
          id: 'name',
          name: ['firstName', 'Last Name'],
          amount: 2
        }
      ]
    },
    {
      label: 'radio',
      base_element: 'input',
      elements: [
        {
          type: 'radio',
          placeholder: 'First Name',
          id: 'name',
          name: 'firstName',
          options: ['Radio 1', 'Radio 2'],
          amount: 1
        }
      ]
    },
    {
      label: 'file',
      base_element: 'DyvixFile',
      elements: [
        {
          type: 'file',
          placeholder: 'First Name',
          id: 'name',
          name: 'firstName',
          amount: 1
        }
      ]
    }
  ];

  it.each(elementCases)(
    '$label element renders and changes values',
    async ({ elements, base_element }) => {
      let changedData: Record<string, unknown> = {};
      let submittedData: Record<string, unknown> = {};
      const onChangeFn = vi.fn((data) => {
        changedData = data;
      });
      const onSubmitFn = vi.fn((data) => {
        submittedData = data;
      });

      const { container, errors } = await InterceptAnyError(
        <DyvixModal
          title="Test Modal"
          elements={elements}
          onChange={onChangeFn}
          onSubmit={onSubmitFn}
        />,
        true
      );

      expect(errors).toHaveLength(0);

      const user = userEvent.setup();
      const firstElement = elements[0];
      const rawName =
        firstElement && 'name' in firstElement ? firstElement.name : '';
      const fieldKey = Array.isArray(rawName) ? rawName[0] : rawName;
      expect(fieldKey).toBeTruthy();
      const key = fieldKey as string;

      if (base_element === 'textarea') {
        const toType = 'Test textarea';
        const el = container.querySelector(
          'textarea'
        ) as HTMLTextAreaElement | null;

        expect(el).toBeInTheDocument();
        await user.click(el!);
        await user.type(el!, toType);

        await waitFor(() => {
          expect(onChangeFn).toHaveBeenCalled();
          expect(el!.value).toBe(toType);
          expect(changedData[key]).toEqual(toType);
        });
      } else if (base_element === 'input') {
        const el = container.querySelector('input') as HTMLInputElement | null;
        expect(el).toBeInTheDocument();

        if (el!.type === 'checkbox') {
          await user.click(el!);
          await waitFor(() => {
            expect(onChangeFn).toHaveBeenCalled();
            expect(el!.checked).toBe(true);
            if (fieldKey) {
              expect(changedData[fieldKey]).toBeDefined();
            }
          });
        } else if (el?.type === 'radio') {
          const exactElement = container.querySelector(
            `#${firstElement?.id}-0`
          ) as HTMLInputElement | null;
          await user.click(exactElement!);
          await waitFor(() => {
            expect(onChangeFn).toHaveBeenCalled();
            expect(exactElement!.checked).toBe(true);
            if (fieldKey) {
              expect(changedData[fieldKey]).toBeDefined();
            }
          });
        } else {
          const toType = 'Test input';
          await user.click(el!);
          await user.type(el!, toType);

          await waitFor(() => {
            expect(onChangeFn).toHaveBeenCalled();
            expect(el!.value).toBe(toType);
            if (fieldKey) {
              expect(changedData[fieldKey]).toEqual(toType);
            }
          });
        }
      } else if (base_element === 'select') {
        const toSelect = 'Test select';
        const el = container.querySelector(
          'select'
        ) as HTMLSelectElement | null;

        expect(el).toBeInTheDocument();
        await user.selectOptions(el!, toSelect);

        await waitFor(() => {
          expect(onChangeFn).toHaveBeenCalled();
          expect(el!.value).toBe(toSelect);
          if (fieldKey) {
            expect(changedData[fieldKey]).toEqual(toSelect);
          }
        });
      } else if (base_element === 'DyvixSelect') {
        const toSelect = 'Test select';
        const input = container.querySelector(
          '.dyvix-select-input'
        ) as HTMLInputElement | null;

        expect(input).toBeInTheDocument();
        await user.click(input!);

        await user.type(input!, 'Test');

        const items = Array.from(
          container.querySelectorAll('.dyvix-select-dropdown-item')
        ) as HTMLElement[];

        expect(items.length).toBeGreaterThan(0);

        const neededItem = items.find(
          (item) => item.textContent.trim() === toSelect
        );

        expect(neededItem).toBeInTheDocument();

        await user.click(neededItem!);

        await waitFor(() => {
          expect(onChangeFn).toHaveBeenCalled();

          expect(changedData[key]).toEqual(toSelect);
        });
      } else if (base_element === 'DyvixFile') {
        const fileInput = container.querySelector(
          'input[type="file"]'
        ) as HTMLInputElement | null;

        expect(fileInput).toBeInTheDocument();
        const fileUser = userEvent.setup({ applyAccept: false });
        const testFile = new File(['hello'], 'test.txt', {
          type: 'text/plain'
        });
        await fileUser.upload(fileInput!, testFile);

        await waitFor(() => {
          expect(onChangeFn).toHaveBeenCalled();
          expect(changedData[fieldKey!]).toBeDefined();
        });
      }

      const btn = container.querySelector(
        '.dyvix-modal-button'
      ) as HTMLButtonElement | null;
      expect(btn).toBeInTheDocument();
      await user.click(btn!);

      await waitFor(() => {
        expect(onSubmitFn).toHaveBeenCalledOnce();
        expect(submittedData[key]).toBeDefined();
        expect(submittedData[key]).toEqual(changedData[key]);
      });
    }
  );

  it('calls onClose when close button is clicked on form type', async () => {
    const onCloseFn = vi.fn();
    const user = userEvent.setup();

    render(<DyvixModal preset="Login" type="form" onClose={onCloseFn} />);

    const closeBtn = document.querySelector(
      '.dyvix-modal-close'
    ) as HTMLButtonElement | null;
    const modal = document.querySelector('.dyvix-modal-wrapper');

    expect(modal).toBeInTheDocument();
    expect(closeBtn).toBeInTheDocument();

    await user.click(closeBtn!);

    await waitFor(() => {
      expect(onCloseFn).toHaveBeenCalledTimes(1);
    });
  });

  it('steps renders and keep last step data', async () => {
    let changedData: Record<string, unknown> = {};
    let submittedData: Record<string, unknown> = {};
    const onChangeFn = vi.fn((data) => {
      changedData = data;
    });
    const onSubmitFn = vi.fn((data) => {
      submittedData = data;
    });

    const steps: DyvixModalStep[] = [
      {
        title: 'Account Details',
        elements: [
          {
            type: 'text',
            placeholder: ['First Name', 'Last Name'],
            id: 'name',
            name: ['firstName', 'lastName'],
            amount: 2
          }
        ]
      },
      {
        title: 'Security',
        elements: [
          {
            type: 'password',
            placeholder: 'Password',
            validation: 'password',
            id: 'password',
            name: 'password',
            amount: 1
          },
          {
            type: 'password',
            placeholder: 'Confirm Password',
            validation: 'password',
            id: 'confirm-password',
            name: 'confirmPassword',
            match: 'password',
            amount: 1
          }
        ]
      }
    ];

    await InterceptAnyError(
      <DyvixModal steps={steps} onSubmit={onSubmitFn} onChange={onChangeFn} />,
      true
    );

    const modal = document.querySelector('.dyvix-modal');

    expect(modal).toBeInTheDocument();
    const user = userEvent.setup();

    for (let stepIndex = 0; stepIndex < steps.length; stepIndex++) {
      const step = steps[stepIndex]!;
      const header = modal?.querySelector('.dyvix-modal-header');

      await waitFor(() => {
        expect(header).toBeInTheDocument();
        expect(header).toHaveTextContent(step.title);
      });

      for (const element of step.elements) {
        if (!element) continue;

        const normalizedName = Array.isArray(element.name)
          ? element.name
          : [element.name];

        for (const fieldName of normalizedName) {
          if (!fieldName) continue;

          const toType =
            element.type === 'password' ? 'Passw0rd!' : `${fieldName} input`;

          const currentElement = modal?.querySelector(
            `[name="${fieldName}"]`
          ) as HTMLElement | null;

          expect(currentElement).toBeInTheDocument();

          await user.click(currentElement!);
          await user.type(currentElement!, toType);

          await waitFor(() => {
            expect(changedData[fieldName]).toEqual(toType);
          });
        }
      }

      if (stepIndex < steps.length - 1) {
        const getBtn = (label: string) =>
          Array.from(modal?.querySelectorAll('.dyvix-modal-button') ?? []).find(
            (button) =>
              (button as HTMLButtonElement).textContent?.trim() === label
          ) as HTMLButtonElement | undefined;

        const nextBtn = getBtn('Next');
        expect(nextBtn).toBeInTheDocument();
        await user.click(nextBtn!);

        await waitFor(() => {
          expect(header).toHaveTextContent(steps[stepIndex + 1]!.title);
        });

        const backBtn = getBtn('Back');
        expect(backBtn).toBeInTheDocument();
        await user.click(backBtn!);

        await waitFor(() => {
          expect(header).toHaveTextContent(step.title);
          expect(changedData.firstName).toBe('firstName input');
          expect(changedData.lastName).toBe('lastName input');
        });

        const nextBtnAgain = getBtn('Next');
        expect(nextBtnAgain).toBeInTheDocument();
        await user.click(nextBtnAgain!);
      } else {
        const submitBtn = Array.from(
          modal?.querySelectorAll('.dyvix-modal-button') ?? []
        ).find(
          (button) =>
            (button as HTMLButtonElement).textContent?.trim() === 'Submit'
        ) as HTMLButtonElement | undefined;

        expect(submitBtn).toBeInTheDocument();
        await user.click(submitBtn!);
      }
    }

    await waitFor(() => {
      expect(onSubmitFn).toHaveBeenCalledOnce();
      expect(changedData).toEqual(submittedData);
    });
  });

  const validationCases = [
    {
      preset: 'email',
      invalid: 'not-an-email',
      valid: 'person@example.com',
      error: 'Invalid email address'
    },
    {
      preset: 'password',
      invalid: 'weak',
      valid: 'Strong1!x',
      error: 'Invalid password'
    },
    {
      preset: 'number',
      invalid: '12x',
      valid: '123',
      error: 'Please enter numbers only.'
    },
    {
      preset: 'url',
      invalid: 'not-a-url',
      valid: 'https://example.com',
      error: 'Please enter a valid URL (e.g., https://example.com).'
    },
    {
      preset: 'mandatory',
      invalid: ' ',
      valid: 'Required value',
      error: 'This field is required.'
    },
    {
      preset: 'date',
      invalid: 'not-a-date',
      valid: '2024-01-15',
      error: 'Please enter a valid date.'
    }
  ] as const;

  it.each(validationCases)(
    '$preset rejects invalid input and accepts valid input',
    async ({ preset, invalid, valid, error }) => {
      const onSubmitFn = vi.fn();
      const user = userEvent.setup();

      render(
        <DyvixModal
          title="login"
          elements={[
            {
              type: 'text',
              placeholder: 'Test',
              validation: preset,
              id: 'test',
              name: 'test',
              amount: 1
            }
          ]}
          onSubmit={onSubmitFn}
        />
      );

      const input = await screen.findByRole('textbox', { name: 'Test' });
      const button = (await screen.findByRole('button', {
        name: 'Submit'
      })) as HTMLButtonElement;

      await user.type(input, invalid);
      expect(await screen.findByText(error)).toBeInTheDocument();

      await user.click(button);
      expect(onSubmitFn).not.toHaveBeenCalled();

      await user.clear(input);
      await user.type(input, valid);
      await user.click(button);

      await waitFor(() => {
        expect(screen.queryByText(error)).not.toBeInTheDocument();
        expect(onSubmitFn).toHaveBeenCalledOnce();
        expect(onSubmitFn).toHaveBeenCalledWith({
          test: valid
        });
      });
    }
  );

  it('applies blocking wrapper styles in default mode and closes on cancel', () => {
    const onClose = vi.fn();

    render(
      <DyvixModal
        mode="default"
        title="login"
        onClose={onClose}
        elements={[
          {
            type: 'text',
            placeholder: 'Test',
            id: 'test',
            name: 'test',
            amount: 1
          }
        ]}
      />
    );

    const modal = screen.getByRole('dialog');
    expect(modal).toBeInTheDocument();
    expect(modal).not.toHaveStyle({ pointerEvents: 'none' });

    fireEvent(modal, new Event('cancel', { cancelable: true }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('allows pointer passthrough in passthrough mode and closes on cancel', () => {
    const onClose = vi.fn();

    render(
      <DyvixModal
        mode="passthrough"
        title="login"
        onClose={onClose}
        elements={[
          {
            type: 'text',
            placeholder: 'Test',
            id: 'test',
            name: 'test',
            amount: 1
          }
        ]}
      />
    );

    const modal = screen.getByRole('dialog');
    expect(modal).toBeInTheDocument();
    expect(modal).toHaveStyle({ pointerEvents: 'none' });

    fireEvent(modal, new Event('cancel', { cancelable: true }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
  it('applies background, and CSS variable overrides to wrapper', async () => {
    render(
      <DyvixModal
        preset="Login"
        background="#111827"
        overrides={{ '--dyvix-modal-border-radius': '8px' }}
      />
    );

    await waitFor(() => {
      const wrapper = document.querySelector('.dyvix-modal-wrapper');

      expect(wrapper).toHaveStyle({
        '--dyvix-modal-bg': '#111827',
        '--dyvix-modal-border-radius': '8px'
      });
    });
  });

  // accessible tests
  it('exposes an accessible dialog', async () => {
    render(<DyvixModal title="Test Modal" preset="Login" />);
    expect(
      await screen.findByRole('dialog', { name: 'Test Modal' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Close modal' })
    ).toBeInTheDocument();
  });

  type ModalA11yCase = {
    name: string;
    props:
      | {
          steps: DyvixModalStep[];
          title?: never;
          elements?: never;
          preset?: never;
        }
      | {
          title: string;
          elements: DyvixModalElements[];
          steps?: never;
          preset?: never;
        };
  };

  it.each([
    {
      name: 'multi-step (text, password)',
      props: {
        steps: [
          {
            title: 'Account Details',
            elements: [
              {
                type: 'text',
                placeholder: ['First Name', 'Last Name'],
                id: 'name',
                name: ['firstName', 'lastName'],
                amount: 2
              }
            ]
          },
          {
            title: 'Security',
            elements: [
              {
                type: 'password',
                placeholder: ['Password'],
                validation: ['password'],
                id: ['password'],
                name: ['password'],
                amount: 1
              },
              {
                type: 'password',
                placeholder: ['Confirm Password'],
                validation: ['password'],
                id: ['confirm-password'],
                name: ['confirmPassword'],
                match: ['password'],
                amount: 1
              }
            ]
          }
        ] as DyvixModalStep[]
      }
    },
    {
      name: 'elements: textarea',
      props: {
        title: 'Notes',
        elements: [
          {
            type: 'textarea' as const,
            placeholder: ['Notes'],
            id: ['notes'],
            name: ['notes'],
            amount: 1
          }
        ]
      }
    },
    {
      name: 'elements: select',
      props: {
        title: 'Country',
        elements: [
          {
            type: 'select' as const,
            placeholder: ['Country'],
            options: ['US', 'CA', 'UK'],
            id: ['country'],
            name: ['country'],
            amount: 1
          }
        ]
      }
    },
    {
      name: 'elements: d-select',
      props: {
        title: 'Dynamic Select',
        elements: [
          {
            type: 'd-select' as const,
            placeholder: ['Option'],
            options: ['One', 'Two'],
            id: ['d-select'],
            name: ['dSelect'],
            amount: 1
          }
        ]
      }
    },
    {
      name: 'elements: autocomplete',
      props: {
        title: 'Search',
        elements: [
          {
            type: 'autocomplete' as const,
            placeholder: ['Search'],
            options: ['Alpha', 'Beta'],
            id: ['autocomplete'],
            name: ['autocomplete'],
            amount: 1
          }
        ]
      }
    },
    {
      name: 'elements: checkbox',
      props: {
        title: 'Terms',
        elements: [
          {
            type: 'checkbox' as const,
            placeholder: ['Accept terms'],
            id: ['terms'],
            name: ['terms'],
            amount: 1
          }
        ]
      }
    },
    {
      name: 'elements: file',
      props: {
        title: 'Upload',
        elements: [
          {
            type: 'file' as const,
            placeholder: ['Attachment'],
            id: ['attachment'],
            name: ['attachment'],
            amount: 1
          }
        ]
      }
    },
    {
      name: 'elements: radio',
      props: {
        title: 'Plan',
        elements: [
          {
            type: 'radio' as const,
            placeholder: ['Plan'],
            options: ['Free', 'Pro'],
            id: ['plan'],
            name: ['plan'],
            amount: 1
          }
        ]
      }
    }
  ] as ModalA11yCase[])(
    'has no accessibility violations when open ($name)',
    async ({ props }) => {
      render(<DyvixModal {...props} />);

      const modal = await screen.findByRole('dialog');
      expect(modal).toBeInTheDocument();
      const results = await axe(modal);
      expect(results).toHaveNoViolations();
    }
  );
});
