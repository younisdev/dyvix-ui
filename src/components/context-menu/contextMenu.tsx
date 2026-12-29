import React from 'react';
import './dependencies/style/style.css';
import { EvaluateFailure, GuardStatus } from '../../utils/DyvixGuard';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ConstructClasses, SmartPropsSplitting } from '../../utils/utils';
import type {
  DyvixContextMenuItemConfig,
  DyvixContextMenuProps
} from './dependencies/context-menu.types';
import { ValidateContextMenu } from './validation';
import DyvixContextMenuItem from './DyvixContextMenuItem';
import DyvixContextMenuSeparator from './DyvixContextMenuSeparator';
import DyvixContextMenuGroup from './DyvixContextMenuGroup';

export const DyvixContextMenuContext = React.createContext<{
  close: () => void;
} | null>(null);

const DyvixContextMenu = Object.assign(
  React.forwardRef<HTMLDivElement, DyvixContextMenuProps>(
    (
      {
        children,
        items,
        animation,
        timeline,
        theme,
        overrides,
        background,
        color,
        style,
        className,
        ...rest
      },
      ref
    ) => {
      const internalRef = React.useRef<HTMLDivElement | null>(null);
      React.useImperativeHandle(
        ref,
        () => internalRef.current as HTMLDivElement
      );
      const addedToTimeLineRef = React.useRef<{
        timeline: gsap.core.Timeline | null;
        theme: string | null;
        animation: string | null;
      } | null>(null);

      const controllerRef = React.useRef<HTMLSpanElement | null>(null);
      const [rawCord, setRawCords] = React.useState({ x: 0, y: 0 });
      const [computedCord, setComputedCords] = React.useState({ x: 0, y: 0 });
      const [mounted, setMounted] = React.useState(false);
      const [status, SetStatus] = React.useState<
        'idle' | 'entering' | 'leaving'
      >('idle');
      const [configs, SetConfig] = React.useState({});
      const instanceId = React.useId();

      const { wrapperProps, elementProps } = SmartPropsSplitting({
        style,
        ...rest
      });

      const previousFocusRef = React.useRef<HTMLElement | null>(null);
      const exitDirectionRef = React.useRef<'next' | 'prev'>('prev');
      const close = React.useCallback(() => SetStatus('leaving'), []);
      const getMenuItems = React.useCallback((): HTMLElement[] => {
        const root = internalRef.current;
        if (!root) return [];
        return Array.from(
          root.querySelectorAll<HTMLElement>(
            '[role="menuitem"]:not([aria-disabled="true"]):not([disabled])'
          )
        );
      }, []);

      React.useEffect(() => {
        if (!mounted) return;

        const raf = requestAnimationFrame(() => {
          const items = getMenuItems();

          items.forEach((el, idx) =>
            el.setAttribute('tabindex', idx === 0 ? '0' : '-1')
          );

          items[0]?.focus();
        });

        return () => cancelAnimationFrame(raf);
      }, [mounted, getMenuItems]);

      React.useEffect(() => {
        if (mounted) return;

        if (exitDirectionRef.current === 'prev') {
          previousFocusRef.current?.focus();
        }

        previousFocusRef.current = null;
      }, [mounted, exitDirectionRef]);

      React.useEffect(() => {
        async function validate() {
          const validator = await ValidateContextMenu(
            animation,
            theme,
            children,
            items,
            SetConfig,
            instanceId
          );

          if (validator.status === GuardStatus.Error) {
            return EvaluateFailure(validator.error, validator.status);
          }
        }

        validate();
      }, [animation, theme, children, items, instanceId]);
      React.useEffect(() => {
        const parent = controllerRef.current?.parentElement;
        if (!parent) return;
        const addedTabIndex =
          !parent.hasAttribute('tabindex') && parent.tabIndex < 0;

        if (addedTabIndex) {
          parent.tabIndex = 0;
        }

        const handleContextMenuCapture = (e: MouseEvent) => {
          exitDirectionRef.current = 'prev';
          e.preventDefault();

          previousFocusRef.current =
            document.activeElement as HTMLElement | null;

          setRawCords({ x: e.clientX, y: e.clientY });
          setMounted(true);
          SetStatus('entering');
        };

        const handleContextMenuBubble = (e: MouseEvent) => {
          e.stopPropagation();
        };

        const handleContextMenuExternalKey = (e: KeyboardEvent) => {
          const isShortcut =
            (e.shiftKey && e.key === 'F10') || e.key === 'ContextMenu';
          const activeElement = document.activeElement;

          if (
            !isShortcut ||
            !(activeElement instanceof HTMLElement) ||
            !parent.contains(activeElement)
          ) {
            return;
          }

          e.preventDefault();
          e.stopPropagation();

          exitDirectionRef.current = 'prev';
          previousFocusRef.current = activeElement;

          const rect = activeElement.getBoundingClientRect();

          setRawCords({
            x: rect.left,
            y: rect.top
          });

          setMounted(true);
          SetStatus('entering');
        };

        document.addEventListener(
          'keydown',
          handleContextMenuExternalKey,
          true
        );
        parent.addEventListener('contextmenu', handleContextMenuCapture, true);
        parent.addEventListener('contextmenu', handleContextMenuBubble);

        return () => {
          if (addedTabIndex && parent.getAttribute('tabindex') === '0') {
            parent.removeAttribute('tabindex');
          }

          document.removeEventListener(
            'keydown',
            handleContextMenuExternalKey,
            true
          );

          parent.removeEventListener(
            'contextmenu',
            handleContextMenuCapture,
            true
          );
          parent.removeEventListener('contextmenu', handleContextMenuBubble);
        };
      }, []);
      React.useLayoutEffect(() => {
        if (!mounted || !internalRef.current) return;

        const rect = internalRef.current.getBoundingClientRect();
        const padding = 10;

        let nextX = rawCord.x;
        let nextY = rawCord.y;

        if (rawCord.x + rect.width + padding > window.innerWidth) {
          nextX = Math.max(padding, rawCord.x - rect.width);
        }

        if (rawCord.y + rect.height + padding > window.innerHeight) {
          nextY = Math.max(padding, rawCord.y - rect.height);
        }

        setComputedCords({ x: nextX, y: nextY });
      }, [rawCord, mounted]);

      React.useEffect(() => {
        if (!mounted) return;

        const handleOutsideClick = (e: MouseEvent) => {
          if (e.button !== 0) return;
          const target = e.target as Node | null;
          if (
            internalRef.current &&
            target &&
            internalRef.current.contains(target)
          ) {
            return;
          }
          exitDirectionRef.current = 'next';
          SetStatus('leaving');
        };
        const handleKeyDown = (e: KeyboardEvent) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            exitDirectionRef.current = 'prev';
            SetStatus('leaving');
            return;
          }

          if (e.key === 'Tab') {
            exitDirectionRef.current = 'next';
            SetStatus('leaving');
            return;
          }
          const items = getMenuItems() as HTMLElement[];
          if (items.length === 0) return;
          const currentIndex = items.findIndex(
            (el) => el === document.activeElement
          );

          if (currentIndex === -1) return;

          const focusItem = (index: number) => {
            const wrapped = (index + items.length) % items.length;
            items.forEach((el, idx) =>
              el.setAttribute('tabindex', idx === wrapped ? '0' : '-1')
            );
            items[wrapped]?.focus();
          };
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            focusItem(currentIndex + 1);
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            focusItem(currentIndex - 1);
          } else if (e.key === 'Home') {
            e.preventDefault();
            focusItem(0);
          } else if (e.key === 'End') {
            e.preventDefault();
            focusItem(items.length - 1);
          } else if (e.key === 'Enter') {
            if (currentIndex === -1) return;

            const currentItem = items[currentIndex];
            const isNativeEnter = currentItem?.matches('button, a[href]');

            exitDirectionRef.current = 'next';

            if (!isNativeEnter) {
              e.preventDefault();
              currentItem?.click();
            }
          } else if (e.key === ' ') {
            if (currentIndex === -1) return;

            e.preventDefault();
            exitDirectionRef.current = 'next';
            items[currentIndex]?.click();
          }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
          document.removeEventListener('mousedown', handleOutsideClick);
          document.removeEventListener('keydown', handleKeyDown);
        };
      }, [mounted, getMenuItems]);

      const compiledChildren = React.useMemo(() => {
        if (children || !Array.isArray(items) || items?.length === 0)
          return children;

        const renderItems = (
          entries: DyvixContextMenuItemConfig[],
          index: string,
          separated?: boolean
        ): React.ReactElement[] => {
          if (!Array.isArray(entries)) return [];

          return entries.flatMap((ele, eleIndex) => {
            if (!ele || typeof ele !== 'object') return [];
            const renderedProps = {
              ...(ele.href && { href: ele.href }),
              ...(ele.onClick && { onClick: ele.onClick }),
              ...(ele.disabled !== undefined && { disabled: ele.disabled })
            };
            const itemEl = (
              <DyvixContextMenuItem
                key={`${index}-${eleIndex}`}
                {...renderedProps}
              >
                {ele.label}
              </DyvixContextMenuItem>
            );

            if (separated && eleIndex < entries.length - 1) {
              return [
                itemEl,
                <DyvixContextMenuSeparator key={`sep-${index}-${eleIndex}`} />
              ];
            }

            return [itemEl];
          });
        };

        return items?.map((entry, index) => {
          if (!entry || typeof entry !== 'object') return null;
          const type = entry.type;

          if (type === 'separator') {
            return <DyvixContextMenuSeparator key={`separator-${index}`} />;
          }

          if (type === 'group') {
            const result = renderItems(
              entry.items,
              `group-item-${index}`,
              entry.separated
            );
            return (
              <DyvixContextMenuGroup key={`group-${index}`}>
                {result}
              </DyvixContextMenuGroup>
            );
          }

          return renderItems([entry], `item-${index}`)[0];
        });
      }, [children, items]);

      const currentAnimation = animation ? (configs as any)['animation'] : null;
      const currentTheme = (configs as any)['theme'];

      useGSAP(
        () => {
          const el = internalRef.current;

          if (!el || !mounted || status === 'idle') return;

          if (!currentAnimation) {
            if (status === 'leaving') {
              setMounted(false);
            }

            SetStatus('idle');
            return;
          }

          gsap.killTweensOf(el);

          if (status === 'entering') {
            const toVars: GSAPTweenVars = {
              ...currentAnimation.to,
              duration: currentAnimation['default-duration'],
              ease: currentAnimation.ease,
              onComplete: () => {
                SetStatus('idle');
              }
            };

            if (timeline) {
              const activeTheme = theme ?? null;
              const activeAnimation = animation ?? null;
              if (
                addedToTimeLineRef.current?.theme === activeTheme &&
                addedToTimeLineRef.current?.animation === activeAnimation &&
                addedToTimeLineRef.current?.timeline === timeline
              )
                return;

              timeline.fromTo(el, currentAnimation.from, toVars);
              addedToTimeLineRef.current = {
                timeline: timeline,
                theme: activeTheme,
                animation: activeAnimation
              };
            } else {
              gsap.fromTo(el, currentAnimation.from, toVars);
            }
          } else if (status === 'leaving') {
            gsap.to(el, {
              ...currentAnimation.from,
              duration: currentAnimation['default-duration'],
              ease: currentAnimation.ease,
              onComplete: () => {
                setMounted(false);
                SetStatus('idle');
              }
            });
          }
        },
        {
          scope: internalRef,
          dependencies: [currentAnimation, status, mounted, theme, timeline]
        }
      );
      const { style: splitElementStyles, ...restElementProps } = elementProps;
      const { style: splitWrapperStyles, ...restWrapperProps } = wrapperProps;
      const props = {
        ...restElementProps,
        role: 'menu',
        className: ConstructClasses(
          'dyvix-context-menu',
          !currentTheme?.class ? 'dyvix-context-menu-default' : '',
          currentTheme?.class,
          className
        ),
        style: {
          ...splitElementStyles
        }
      };
      const combinedWrapperStyles = {
        position: 'fixed',
        top: computedCord.y,
        left: computedCord.x,
        ...splitWrapperStyles,
        ...{
          ...(background && {
            '--dyvix-context-menu-bg': background,
            '--dyvix-context-menu-hover-bg': background
          }),
          ...(color && { '--dyvix-context-menu-color': color })
        },
        ...overrides
      };

      return (
        <DyvixContextMenuContext.Provider value={{ close }}>
          <span aria-hidden style={{ display: 'none' }} ref={controllerRef} />
          {mounted && (
            <div
              className="dyvix-context-menu-wrapper"
              ref={internalRef}
              {...restWrapperProps}
              style={combinedWrapperStyles}
            >
              <div {...props}>{compiledChildren}</div>
            </div>
          )}
        </DyvixContextMenuContext.Provider>
      );
    }
  ),
  {
    Item: DyvixContextMenuItem,
    Group: DyvixContextMenuGroup,
    Separator: DyvixContextMenuSeparator
  }
);

DyvixContextMenu.displayName = 'DyvixContextMenu';

export default DyvixContextMenu;
