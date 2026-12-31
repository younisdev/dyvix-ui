import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import { DyvixSkeletonWrapper } from '../src';
import { createMockAnimationAndThemeConfig } from './utils/testHelpers';
import { gsapMock } from './utils/gsapTestHelpers';
import { axe } from 'vitest-axe';
import {
  PERSISTENT_ANIMATIONS_Array,
  type presistantAnimations
} from '../src/components/skeleton/dependencies/skeleton.types';

vi.mock('gsap', async () => ({
  default: (await import('./utils/gsapTestHelpers')).gsapMock,
  gsap: (await import('./utils/gsapTestHelpers')).gsapMock
}));

vi.mock('@gsap/react', async () => ({
  useGSAP: (await import('./utils/gsapTestHelpers')).useGSAPMock
}));

vi.mock('../src/components/skeleton/validation', () => ({
  ValidateSkeleton: vi.fn(async (_animation, setConfig) => {
    setConfig(createMockAnimationAndThemeConfig('Skeleton', null));

    return { status: 'ok' };
  })
}));

describe('DyvixSkeletonWrapper Test', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders profile div when loaded / not loading', () => {
    render(
      <DyvixSkeletonWrapper loading={false}>
        <div data-testid="profile">
          <img src="https://example.com/avatar.png" alt="Profile avatar" />
          <h2>John Doe</h2>
        </div>
      </DyvixSkeletonWrapper>
    );
    expect(screen.getByTestId('profile')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'Profile avatar' })
    ).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('generates dynamic skeleton nodes for nested elements and ignores div', async () => {
    render(
      <DyvixSkeletonWrapper loading={true}>
        <div data-testid="profile">
          <img src="https://example.com/avatar.png" alt="Profile avatar" />
          <h2>John Doe</h2>
        </div>
      </DyvixSkeletonWrapper>
    );

    const divElement = screen.getByTestId('profile');
    expect(divElement).toBeInTheDocument();
    expect(divElement).not.toHaveClass('dyvix-skeleton-overlay');

    const img = divElement.querySelector('img');
    expect(img).not.toBeNull();
    expect(img).toHaveClass('dyvix-skeleton-overlay');
    expect(img).toHaveAttribute('alt', '');
    expect(img).toHaveAttribute('aria-hidden', 'true');
    expect(img).toHaveAttribute(
      'src',
      expect.stringContaining('data:image/gif')
    );

    const h2 = within(divElement).getByRole('heading', { hidden: true });
    expect(h2).toHaveClass('dyvix-skeleton-overlay');
    expect(h2).toHaveAttribute('aria-hidden', 'true');

    const skeletonText = divElement.querySelector('.dyvix-skeleton-text');
    expect(skeletonText).toHaveTextContent('John Doe');
    expect(skeletonText).toHaveAttribute('aria-hidden', 'true');
  });
  it('generates dynamic skeleton nodes for selected elements and ignores the rest', async () => {
    render(
      <DyvixSkeletonWrapper hideIds={['hide-img']}>
        <div data-testid="profile">
          <img
            id="hide-img"
            src="https://example.com/avatar.png"
            alt="Profile avatar"
          />
          <h2>John Doe</h2>
        </div>
      </DyvixSkeletonWrapper>
    );

    const divElement = screen.getByTestId('profile');
    expect(divElement).toBeInTheDocument();
    expect(divElement).not.toHaveClass('dyvix-skeleton-overlay');

    const img = divElement.querySelector('img');
    expect(img).not.toBeNull();
    expect(img).not.toHaveClass('dyvix-skeleton-overlay');
    expect(img).toHaveAttribute('alt', 'Profile avatar');
    expect(img).not.toHaveAttribute('aria-hidden', 'true');
    expect(img).not.toHaveAttribute(
      'src',
      expect.stringContaining('data:image/gif')
    );

    const h2 = within(divElement).getByRole('heading', { hidden: true });
    await waitFor(() => {
      expect(h2).toHaveClass('dyvix-skeleton-overlay');
      expect(h2).toHaveAttribute('aria-hidden', 'true');
    });
    const skeletonText = divElement.querySelector('.dyvix-skeleton-text');
    expect(skeletonText).toHaveTextContent('John Doe');
    expect(skeletonText).toHaveAttribute('aria-hidden', 'true');
  });
  it('skeletonizes only elements listed in keepIds', async () => {
    render(
      <DyvixSkeletonWrapper loading={true} keepIds={['keep-img']}>
        <div data-testid="profile">
          <img
            id="keep-img"
            src="https://example.com/avatar.png"
            alt="Profile avatar"
          />
          <h2>John Doe</h2>
        </div>
      </DyvixSkeletonWrapper>
    );

    const divElement = screen.getByTestId('profile');
    expect(divElement).not.toHaveClass('dyvix-skeleton-overlay');

    const img = divElement.querySelector('#keep-img');
    expect(img).toHaveClass('dyvix-skeleton-overlay');
    expect(img).toHaveAttribute('alt', '');
    expect(img).toHaveAttribute(
      'src',
      'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs='
    );
    expect(img).toHaveAttribute('aria-hidden', 'true');

    const h2 = within(divElement).getByRole('heading', { hidden: true });
    await waitFor(() => {
      expect(h2).not.toHaveClass('dyvix-skeleton-overlay');
      expect(h2).not.toHaveAttribute('aria-hidden', 'true');
      expect(h2).toHaveTextContent('John Doe');
    });

    const skeletonText = divElement.querySelector('.dyvix-skeleton-text');
    expect(skeletonText).not.toBeInTheDocument();
  });
  it('skips sub-tree of non valid ele', async () => {
    const { container } = render(
      <DyvixSkeletonWrapper loading={true}>
        <div data-testid="profile">
          <img src="https://example.com/avatar.png" alt="Profile avatar" />
          <h2>John Doe</h2>
        </div>
        <svg data-testid="icon">
          <path d="M0 0h24v24H0z" />
        </svg>
      </DyvixSkeletonWrapper>
    );

    const svg = screen.getByTestId('icon');
    expect(svg).not.toHaveClass('dyvix-skeleton-overlay');
    expect(svg).not.toHaveAttribute('aria-hidden', 'true');
    expect(svg.querySelector('path')).not.toHaveClass('dyvix-skeleton-overlay');

    const divElement = screen.getByTestId('profile');
    expect(divElement).not.toHaveClass('dyvix-skeleton-overlay');

    const img = divElement.querySelector('img');
    await waitFor(() => {
      expect(img).toHaveClass('dyvix-skeleton-overlay');
      expect(img).toHaveAttribute('aria-hidden', 'true');
    });

    const skeletonText = container.querySelector('.dyvix-skeleton-text');
    expect(skeletonText).toHaveTextContent('John Doe');
  });

  it('runs the configured animation and adds it to a supplied timeline', async () => {
    const { rerender } = render(
      <DyvixSkeletonWrapper animation="fade">
        <div data-testid="profile">
          <img src="https://example.com/avatar.png" alt="Profile avatar" />
          <h2>John Doe</h2>
        </div>
      </DyvixSkeletonWrapper>
    );

    await waitFor(() => {
      expect(gsapMock.fromTo).toHaveBeenCalled();
    });

    const timeline = { fromTo: vi.fn() };
    rerender(
      <DyvixSkeletonWrapper animation="zoom" timeline={timeline as never}>
        <div data-testid="profile">
          <img src="https://example.com/avatar.png" alt="Profile avatar" />
          <h2>John Doe</h2>
        </div>
      </DyvixSkeletonWrapper>
    );

    await waitFor(() => {
      expect(timeline.fromTo).toHaveBeenCalled();
    });
  });

  it.each(PERSISTENT_ANIMATIONS_Array)(
    'applies %s persistent animation',
    async (anim: presistantAnimations) => {
      const { container } = render(
        <DyvixSkeletonWrapper loading={true} skeletonAnimation={anim}>
          <div data-testid="profile">
            <img src="https://example.com/avatar.png" alt="Profile avatar" />
            <h2>John Doe</h2>
          </div>
        </DyvixSkeletonWrapper>
      );

      const wrapper = container.querySelector('.dyvix-skeleton-wrapper');

      expect(wrapper).toHaveStyle({
        '--dyvix-skeleton-animation': `dyvix-skeleton-${anim}`
      });
    }
  );

  it('has no accessibility violations', async () => {
    const { container } = render(
      <DyvixSkeletonWrapper loading={false}>
        <div data-testid="profile">
          <img src="https://example.com/avatar.png" alt="Profile avatar" />
          <h2>John Doe</h2>
        </div>
      </DyvixSkeletonWrapper>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
