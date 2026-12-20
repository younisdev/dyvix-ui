import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { DyvixFile } from '../src';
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

vi.mock('../src/components/file/validation', () => ({
  Validatefile: vi.fn(async (_animation, theme, setConfig) => {
    setConfig(createMockAnimationAndThemeConfig('File', theme));
    return { status: 'ok' };
  })
}));

describe('DyvixFile Test', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders file label', () => {
    render(<DyvixFile label="Upload Test" />);

    expect(screen.getByText('Upload Test')).toBeInTheDocument();
  });

  it('calls onUpload when a file is selected', async () => {
    const user = userEvent.setup();
    const onFileFn = vi.fn();

    const { container } = render(
      <DyvixFile onUpload={onFileFn} accept=".txt" />
    );

    const fileInput = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;

    const testFile = new File(['hello'], 'test.txt', {
      type: 'text/plain'
    });
    expect(fileInput).toBeInTheDocument();

    await user.upload(fileInput, testFile);

    await waitFor(() => {
      expect(onFileFn).toHaveBeenCalledOnce();
      expect(onFileFn).toHaveBeenCalledWith(testFile);
    });

    expect(fileInput.files).toHaveLength(1);
  });

  it('displays extensionless and long extensionless file names properly', async () => {
    const user = userEvent.setup({ applyAccept: false });

    const { container } = render(<DyvixFile />);

    const fileInput = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;

    expect(fileInput).toBeInTheDocument();

    const extensionlessFile = new File(['hello'], 'no_extension', {
      type: 'text/plain'
    });
    await user.upload(fileInput, extensionlessFile);

    await waitFor(() => {
      expect(screen.getByText('no_extension')).toBeInTheDocument();
    });

    const longExtensionlessFile = new File(
      ['hello'],
      'very_long_extensionless_filename',
      { type: 'text/plain' }
    );
    await user.upload(fileInput, longExtensionlessFile);

    await waitFor(() => {
      expect(screen.getByText('very_long_ext...')).toBeInTheDocument();
    });
  });

  it('displays long file names and long extensions files properly', async () => {
    const user = userEvent.setup({ applyAccept: false });

    const { container } = render(<DyvixFile />);

    const fileInput = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;

    expect(fileInput).toBeInTheDocument();

    const longFileName = new File(['hello'], 'very_long_report_name.txt', {
      type: 'text/plain'
    });
    await user.upload(fileInput, longFileName);

    await waitFor(() => {
      expect(screen.getByText('very_long...txt')).toBeInTheDocument();
    });

    const longExtensionNameFile = new File(['hello'], 'file.longextension', {
      type: 'text/plain'
    });
    await user.upload(fileInput, longExtensionNameFile);

    await waitFor(() => {
      expect(screen.getByText('file.longexte...')).toBeInTheDocument();
    });
  });

  it('handle and display multiple files cleanly', async () => {
    const user = userEvent.setup();
    const onFileFn = vi.fn();

    const { container } = render(
      <DyvixFile accept=".txt" onUpload={onFileFn} multiple />
    );
    const fileInput = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;

    const file_1 = new File(['hello'], 'file_1.txt', {
      type: 'text/plain'
    });

    const file_2 = new File(['hello2'], 'file_2.txt', {
      type: 'text/plain'
    });

    await user.upload(fileInput, [file_1, file_2]);

    expect(await screen.findByText('2 files selected.')).toBeInTheDocument();
    expect(onFileFn).toHaveBeenCalledOnce();
    const received = onFileFn.mock.calls[0]?.[0] as FileList;
    expect(Array.from(received)).toEqual([file_1, file_2]);
  });
  it('prevents file triggering when disabled', async () => {
    const onUploadFn = vi.fn();
    const user = userEvent.setup();

    const { container } = render(<DyvixFile onUpload={onUploadFn} disabled />);
    const fileInput = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const wrapper = container.querySelector('.dyvix-file-wrapper');
    const label = container.querySelector('label.dyvix-file');

    const testFile = new File(['hello'], 'test.txt', {
      type: 'text/plain'
    });

    expect(fileInput).toBeInTheDocument();
    expect(fileInput).toBeDisabled();
    expect(wrapper).toHaveAttribute('data-disabled', 'true');
    expect(label).toHaveAttribute('aria-disabled', 'true');

    await user.upload(fileInput, testFile);

    expect(onUploadFn).not.toHaveBeenCalled();
    expect(screen.getByText('Upload File')).toBeInTheDocument();
  });

  it('applies background, color, and CSS variable overrides to wrapper', async () => {
    const { container } = render(
      <DyvixFile
        label="Upload Test"
        background="#111827"
        color="#f9fafb"
        overrides={{ '--dyvix-file-border-radius': '8px' }}
      />
    );

    await waitFor(() => {
      const wrapper = container.querySelector('.dyvix-file-wrapper');

      expect(wrapper).toHaveStyle({
        '--dyvix-file-bg': '#111827',
        '--dyvix-file-color': '#f9fafb',
        '--dyvix-file-border-radius': '8px'
      });
    });
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <DyvixFile
        label="Upload Test"
      />
    );

    const file = container.querySelector('.dyvix-file-wrapper') as HTMLElement;
    const results = await axe(file);
    expect(results).toHaveNoViolations();
  });
});
