import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import { DyvixNav } from '../src';
import userEvent from '@testing-library/user-event';
import { expectErrorTransaction } from './utils/testHelpers';
import { axe } from 'vitest-axe';

vi.mock('gsap', async () => ({
  default: (await import('./utils/gsapTestHelpers')).gsapMock,
  gsap: (await import('./utils/gsapTestHelpers')).gsapMock
}));

vi.mock('@gsap/react', async () => ({
  useGSAP: (await import('./utils/gsapTestHelpers')).useGSAPMock
}));

describe('DyvixNav Test', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders Nav children', () => {
    render(
      <DyvixNav>
        <DyvixNav.Brand href="/">Brand</DyvixNav.Brand>
        <DyvixNav.Menu>
          <DyvixNav.Link href="/link1">link 1</DyvixNav.Link>
          <DyvixNav.Link href="/link2">link 2</DyvixNav.Link>
        </DyvixNav.Menu>
      </DyvixNav>
    );

    const navigation = screen.getByRole('navigation');

    expect(navigation).toBeInTheDocument();

    const brand = within(navigation).getByRole('link', { name: /brand/i });
    const link1 = within(navigation).getByRole('link', { name: /link 1/i });
    const link2 = within(navigation).getByRole('link', { name: /link 2/i });

    expect(brand).toHaveAttribute('href', '/');
    expect(link1).toHaveAttribute('href', '/link1');
    expect(link2).toHaveAttribute('href', '/link2');
  });

  it('renders nav using config-driven mode', async () => {
    render(
      <DyvixNav
        brand={{ label: 'Brand', href: '/' }}
        items={[
          { label: 'link 1', href: '/link1' },
          { label: 'link 2', href: '/link2' }
        ]}
      />
    );
    const navigation = screen.getByRole('navigation');

    expect(navigation).toBeInTheDocument();

    const brand = within(navigation).getByRole('link', { name: /brand/i });
    const link1 = within(navigation).getByRole('link', { name: /link 1/i });
    const link2 = within(navigation).getByRole('link', { name: /link 2/i });

    expect(brand).toHaveAttribute('href', '/');
    expect(link1).toHaveAttribute('href', '/link1');
    expect(link2).toHaveAttribute('href', '/link2');
  });

  it('triggers nav link onclick', async () => {
    const user = userEvent.setup();
    const onClickLink1 = vi.fn();
    const onClickLink2 = vi.fn();

    render(
      <DyvixNav>
        <DyvixNav.Menu>
          <DyvixNav.Link onClick={onClickLink1}>link 1</DyvixNav.Link>
          <DyvixNav.Link onClick={onClickLink2}>link 2</DyvixNav.Link>
        </DyvixNav.Menu>
      </DyvixNav>
    );
    const navigation = screen.getByRole('navigation');

    expect(navigation).toBeInTheDocument();

    const link1 = within(navigation).getByText('link 1');
    const link2 = within(navigation).getByText('link 2');
    await user.click(link1);
    await user.click(link2);

    expect(onClickLink1).toHaveBeenCalledTimes(1);
    expect(onClickLink2).toHaveBeenCalledTimes(1);
  });

  it('triggers nav link onclick using config-driven mode', async () => {
    const user = userEvent.setup();
    const onClickLink1 = vi.fn();
    const onClickLink2 = vi.fn();

    render(
      <DyvixNav
        brand={{ label: 'Brand', href: '/' }}
        items={[
          { label: 'link 1', onClick: onClickLink1 },
          { label: 'link 2', onClick: onClickLink2 }
        ]}
      />
    );
    const navigation = screen.getByRole('navigation');

    expect(navigation).toBeInTheDocument();

    const link1 = within(navigation).getByText('link 1');
    const link2 = within(navigation).getByText('link 2');
    await user.click(link1);
    await user.click(link2);

    expect(onClickLink1).toHaveBeenCalledTimes(1);
    expect(onClickLink2).toHaveBeenCalledTimes(1);
  });

  it.each([
    {
      name: 'brand is null',
      brand: null as any,
      items: [{ label: 'link 1', href: '/link1' }],
      expectedError: 'brand prop must be an object with a non-empty label.'
    },
    {
      name: 'brand label is missing or empty',
      brand: { label: '   ', href: '/' },
      items: [{ label: 'link 1', href: '/link1' }],
      expectedError: 'brand prop must be an object with a non-empty label.'
    },
    {
      name: 'items is not an array',
      brand: { label: 'Brand', href: '/' },
      items: undefined as any,
      expectedError: 'items prop must be a valid array.'
    },
    {
      name: 'items is empty',
      brand: { label: 'Brand', href: '/' },
      items: [],
      expectedError: 'items prop cannot be empty.'
    },
    {
      name: 'an item is null or missing label',
      brand: { label: 'Brand', href: '/' },
      items: [{ href: '/link1' }] as any,
      expectedError: 'All item entries must be objects with a non-empty label.'
    }
  ])('logs an error when $name', async ({ brand, items, expectedError }) => {
    await expectErrorTransaction(
      <DyvixNav brand={brand} items={items} />,
      expectedError
    );
  });

  it('applies background, color, and CSS variable overrides to wrapper', async () => {
    render(
      <DyvixNav
        background="#111827"
        color="#f9fafb"
        overrides={{ '--dyvix-nav-border-radius': '8px' }}
      >
        <DyvixNav.Brand href="/">Brand</DyvixNav.Brand>
        <DyvixNav.Menu>
          <DyvixNav.Link href="/link1">link 1</DyvixNav.Link>
          <DyvixNav.Link href="/link2">link 2</DyvixNav.Link>
        </DyvixNav.Menu>
      </DyvixNav>
    );

    await waitFor(() => {
      const wrapper = screen.getByRole('navigation').parentElement;

      expect(wrapper).toHaveStyle({
        '--dyvix-nav-bg': '#111827',
        '--dyvix-nav-color': '#f9fafb',
        '--dyvix-nav-border-radius': '8px'
      });
    });
  });
  it('has no accessibility violations', async () => {
    const { container } = render(
      <DyvixNav>
        <DyvixNav.Brand href="/">Brand</DyvixNav.Brand>
        <DyvixNav.Menu>
          <DyvixNav.Link href="/link1">link 1</DyvixNav.Link>
          <DyvixNav.Link href="/link2">link 2</DyvixNav.Link>
        </DyvixNav.Menu>
      </DyvixNav>
    );

    const nav = container.querySelector('.dyvix-nav-wrapper') as HTMLElement;
    const results = await axe(nav);
    expect(results).toHaveNoViolations();
  });
});
