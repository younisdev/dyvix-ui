import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, waitFor, within } from '@testing-library/react';
import { createRef } from 'react';
import { DyvixMarquee } from '../src';
import { GuardStatus } from '../src/utils/DyvixGuard';
import { ValidateAndLoadJSON } from '../src/utils/Smart Json Caching/SJCManager';
import { ValidateMarquee } from '../src/components/marquee/validation';
import { mockAnimationAndThemeConfig } from './utils/testHelpers';
import { axe } from 'vitest-axe';
import Version from '../package.json';

const { tween, fromTo, set, killTweensOf } = vi.hoisted(() => {
  const tween = {
    pause: vi.fn(),
    play: vi.fn(),
    kill: vi.fn()
  };
  return {
    tween,
    fromTo: vi.fn(
      (..._args: [unknown, Record<string, unknown>, Record<string, unknown>]) =>
        tween
    ),
    set: vi.fn(),
    killTweensOf: vi.fn()
  };
});

vi.mock('gsap', () => ({
  default: {
    set,
    fromTo,
    to: vi.fn(),
    killTweensOf,
    timeline: vi.fn(() => ({
      to: vi.fn().mockReturnThis()
    }))
  }
}));

vi.mock('@gsap/react', async () => ({
  useGSAP: (await import('./utils/gsapTestHelpers')).useGSAPMock
}));

vi.mock('../src/utils/Smart Json Caching/SJCManager', () => ({
  ValidateAndLoadJSON: vi.fn()
}));

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

describe('DyvixMarquee Test', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubGlobal('ResizeObserver', ResizeObserverMock);
    mockAnimationAndThemeConfig(vi.mocked(ValidateAndLoadJSON), 'Marquee', {
      animation: {
        from: { opacity: 0 },
        to: { opacity: 1 },
        'default-duration': 1,
        ease: 'none'
      }
    });
  });

  it('renders marquee children and item links', () => {
    const { container } = render(
      <DyvixMarquee>
        <DyvixMarquee.Item>First item</DyvixMarquee.Item>
        <DyvixMarquee.Item href="/news">News</DyvixMarquee.Item>
      </DyvixMarquee>
    );

    const marquee = container.querySelector('.dyvix-marquee');
    const content = container.querySelector('.dyvix-marquee-content');

    expect(marquee).toBeInTheDocument();
    expect(content).toHaveTextContent('First item');
    expect(
      within(content as HTMLElement).getByRole('link', { name: 'News' })
    ).toHaveAttribute('href', '/news');
  });

  it('renders marquee using config-driven items', () => {
    render(
      <DyvixMarquee
        items={[{ label: 'Home', href: '/' }, { label: 'About' }]}
        animation={null}
      />
    );

    const content = document.querySelector('.dyvix-marquee-content');

    expect(content).toHaveTextContent('Home');
    expect(content).toHaveTextContent('About');
    expect(
      within(content as HTMLElement).getByRole('link', { name: 'Home' })
    ).toHaveAttribute('href', '/');
  });

  it('applies direction, colors, and CSS variable overrides', () => {
    const { container } = render(
      <DyvixMarquee
        direction="vertical"
        background="#111827"
        color="#f9fafb"
        overrides={{ '--dyvix-marquee-gap': '1rem' }}
      >
        Content
      </DyvixMarquee>
    );

    const wrapper = container.querySelector('.dyvix-marquee-wrapper');

    expect(wrapper).toHaveClass('dyvix-marquee-vertical');
    expect(wrapper).toHaveStyle({
      '--dyvix-marquee-bg': '#111827',
      '--dyvix-marquee-color': '#f9fafb',
      '--dyvix-marquee-gap': '1rem'
    });
  });

  it('exposes the wrapper through its ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <DyvixMarquee ref={ref} animation={null}>
        Content
      </DyvixMarquee>
    );

    expect(ref.current).toBe(container.querySelector('.dyvix-marquee-wrapper'));
  });

  it('forwards item click handlers', () => {
    const onClick = vi.fn();
    const { container } = render(
      <DyvixMarquee>
        <DyvixMarquee.Item onClick={onClick}>Clickable item</DyvixMarquee.Item>
      </DyvixMarquee>
    );

    const item = container.querySelector(
      '.dyvix-marquee-content .dyvix-marquee-item'
    );
    fireEvent.click(item!);

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('duplicates items to fill the marquee viewport', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      () =>
        ({
          x: 0,
          y: 0,
          width: 40,
          height: 20,
          top: 0,
          right: 40,
          bottom: 20,
          left: 0,
          toJSON: vi.fn()
        }) as DOMRect
    );

    const { container } = render(
      <DyvixMarquee animation={null}>
        <DyvixMarquee.Item>One</DyvixMarquee.Item>
        <DyvixMarquee.Item>Two</DyvixMarquee.Item>
      </DyvixMarquee>
    );

    await waitFor(() => {
      const content = container.querySelector('.dyvix-marquee-content');
      expect(
        content?.querySelectorAll('.dyvix-marquee-item-wrapper').length
      ).toBeGreaterThan(2);
    });
  });

  it('animates vertically in reverse and pauses on hover', async () => {
    const { container } = render(
      <DyvixMarquee
        animation={null}
        direction="vertical"
        reverse
        speed={2}
        repeat={3}
        pauseOnHover
      >
        Content
      </DyvixMarquee>
    );

    const track = container.querySelector('.dyvix-marquee-track');

    await waitFor(() => expect(fromTo).toHaveBeenCalledOnce());
    expect(fromTo).toHaveBeenCalledWith(
      track,
      { yPercent: -50 },
      expect.objectContaining({
        yPercent: 0,
        duration: 10,
        repeat: 3
      })
    );

    fireEvent.mouseEnter(track!);
    fireEvent.mouseLeave(track!);
    expect(tween.pause).toHaveBeenCalledOnce();
    expect(tween.play).toHaveBeenCalledOnce();

    const onRepeat = fromTo.mock.calls[0]?.[2].onRepeat;
    if (typeof onRepeat === 'function') onRepeat();
    expect(set).toHaveBeenCalledWith(track, { yPercent: -50 });
  });

  it('uses the supplied timeline for the entrance animation', async () => {
    const timeline = { fromTo: vi.fn() };
    const { container } = render(
      <DyvixMarquee timeline={timeline as never} animation="fade" theme="Frost">
        Content
      </DyvixMarquee>
    );

    await waitFor(() => expect(timeline.fromTo).toHaveBeenCalledOnce());
    expect(timeline.fromTo).toHaveBeenCalledWith(
      container.querySelector('.dyvix-marquee-wrapper'),
      { opacity: 0 },
      expect.objectContaining({ opacity: 1, duration: 1, ease: 'none' })
    );
    expect(container.querySelector('.dyvix-marquee')).toHaveClass(
      'dyvix-marquee-frost'
    );
  });

  it('does not add the same entrance animation to a timeline twice', async () => {
    const timeline = { fromTo: vi.fn() };
    const { rerender } = render(
      <DyvixMarquee timeline={timeline as never} animation="fade">
        Content
      </DyvixMarquee>
    );

    await waitFor(() => expect(timeline.fromTo).toHaveBeenCalledOnce());

    rerender(
      <DyvixMarquee timeline={timeline as never} animation="fade" theme={null}>
        Content
      </DyvixMarquee>
    );

    await waitFor(() => expect(fromTo).toHaveBeenCalled());
    expect(timeline.fromTo).toHaveBeenCalledOnce();
  });

  it('cleans up the animation and theme style on unmount', async () => {
    const { unmount } = render(
      <DyvixMarquee theme="Frost" animation="fade">
        Content
      </DyvixMarquee>
    );

    await waitFor(() => expect(fromTo).toHaveBeenCalled());
    const instance = vi.mocked(ValidateAndLoadJSON).mock.calls[0]?.[5];
    const style = document.createElement('style');
    style.id = `DYVIX_${Version['version']}_Marquee_theme_${instance}`;
    document.head.append(style);

    unmount();

    expect(tween.kill).toHaveBeenCalled();
    await waitFor(() => {
      expect(document.getElementById(style.id)).not.toBeInTheDocument();
    });
  });

  it('logs validation failures', async () => {
    vi.mocked(ValidateAndLoadJSON).mockImplementation(
      async (_cacheMap, _key, _callback, utilityKey) => ({
        status: utilityKey !== 'animation',
        config: {}
      })
    );
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<DyvixMarquee animation="fade">Content</DyvixMarquee>);

    await waitFor(() =>
      expect(error).toHaveBeenCalledWith(
        '[Dyvix UI] - Please provide a valid animation.'
      )
    );
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <DyvixMarquee>
        <DyvixMarquee.Item>First item</DyvixMarquee.Item>
        <DyvixMarquee.Item href="/news">News</DyvixMarquee.Item>
      </DyvixMarquee>
    );

    const marquee = container.querySelector(
      '.dyvix-marquee-wrapper'
    ) as HTMLElement;
    const results = await axe(marquee);
    expect(results).toHaveNoViolations();
  });
});

describe('ValidateMarquee', () => {
  const valid = { status: true, config: {} };

  beforeEach(() => vi.resetAllMocks());

  it('uses the theme default animation when animation is omitted', async () => {
    vi.mocked(ValidateAndLoadJSON)
      .mockResolvedValueOnce({
        status: true,
        config: { theme: { 'default-animation': 'fade' } }
      })
      .mockResolvedValueOnce(valid);

    const result = await ValidateMarquee(
      null,
      'Frost',
      'Content',
      undefined,
      vi.fn(),
      'instance'
    );

    expect(result).toEqual({ status: GuardStatus.Success });
    expect(vi.mocked(ValidateAndLoadJSON).mock.calls[1]?.[1]).toBe('fade');
  });

  it('rejects an unknown theme', async () => {
    vi.mocked(ValidateAndLoadJSON)
      .mockResolvedValueOnce({ status: false, config: {} })
      .mockResolvedValueOnce(valid);

    const result = await ValidateMarquee(
      'fade',
      'Unknown',
      'Content',
      undefined,
      vi.fn(),
      'instance'
    );

    expect(result).toEqual({
      status: GuardStatus.Error,
      error: 'Please provide a valid theme.'
    });
  });

  it('rejects an unknown animation', async () => {
    vi.mocked(ValidateAndLoadJSON)
      .mockResolvedValueOnce(valid)
      .mockResolvedValueOnce({ status: false, config: {} });

    const result = await ValidateMarquee(
      'unknown',
      null,
      'Content',
      undefined,
      vi.fn(),
      'instance'
    );

    expect(result).toEqual({
      status: GuardStatus.Error,
      error: 'Please provide a valid animation.'
    });
  });

  it('allows an omitted animation without a theme', async () => {
    vi.mocked(ValidateAndLoadJSON)
      .mockResolvedValueOnce({ status: false, config: {} })
      .mockResolvedValueOnce({ status: false, config: {} });

    const result = await ValidateMarquee(
      null,
      null,
      'Content',
      undefined,
      vi.fn(),
      'instance'
    );

    expect(result).toEqual({ status: GuardStatus.Success });
  });

  it('requires a non-empty items array when no children are provided', async () => {
    vi.mocked(ValidateAndLoadJSON).mockResolvedValue(valid);

    const result = await ValidateMarquee(
      'fade',
      null,
      null,
      [],
      vi.fn(),
      'instance'
    );

    expect(result).toEqual({
      status: GuardStatus.Error,
      error: 'items prop must be a valid array.'
    });
  });

  it.each([
    ['non-object item', [42]],
    ['null item', [null]],
    ['missing label', [{}]],
    ['non-string href', [{ label: 'Home', href: 42 }]]
  ])('rejects malformed config items: %s', async (_name, items) => {
    vi.mocked(ValidateAndLoadJSON).mockResolvedValue(valid);

    const result = await ValidateMarquee(
      'fade',
      null,
      null,
      items as never,
      vi.fn(),
      'instance'
    );

    expect(result).toEqual({
      status: GuardStatus.Error,
      error: 'All column entries must be objects containing a label.'
    });
  });

  it('accepts valid config items', async () => {
    vi.mocked(ValidateAndLoadJSON).mockResolvedValue(valid);

    const result = await ValidateMarquee(
      'fade',
      null,
      null,
      [{ label: 'Home', href: '/' }],
      vi.fn(),
      'instance'
    );

    expect(result).toEqual({ status: GuardStatus.Success });
  });
});
