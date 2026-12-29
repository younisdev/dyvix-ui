import React from 'react';
import './dependencies/style/style.css';
import { EvaluateFailure, GuardStatus } from '../../utils/DyvixGuard';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import Version from '../../../package.json';
import { ConstructClasses, SmartPropsSplitting } from '../../utils/utils';
import type {
  CommandContext,
  DyvixCommandMenuProps,
  DyvixLog,
  LogType
} from './dependencies/command-menu.types';
import { defaultCommands } from './dependencies/defaultCommands';
import { ValidateCommandMenu } from './validation';

type ConsoleLogListener = (type: LogType, ...args: any[]) => void;

const consoleLogListeners = new Set<ConsoleLogListener>();
let originalConsoleMethods: Pick<Console, 'log' | 'warn' | 'error'> | null =
  null;

function subscribeToConsoleLogs(listener: ConsoleLogListener) {
  if (consoleLogListeners.size === 0) {
    originalConsoleMethods = {
      log: console.log,
      warn: console.warn,
      error: console.error
    };

    console.log = (...args: any[]) => {
      originalConsoleMethods?.log.apply(console, args);
      consoleLogListeners.forEach((currentListener) =>
        currentListener('Log', ...args)
      );
    };
    console.warn = (...args: any[]) => {
      originalConsoleMethods?.warn.apply(console, args);
      consoleLogListeners.forEach((currentListener) =>
        currentListener('Warning', ...args)
      );
    };
    console.error = (...args: any[]) => {
      originalConsoleMethods?.error.apply(console, args);
      consoleLogListeners.forEach((currentListener) =>
        currentListener('Error', ...args)
      );
    };
  }

  consoleLogListeners.add(listener);

  return () => {
    consoleLogListeners.delete(listener);

    if (consoleLogListeners.size === 0 && originalConsoleMethods) {
      console.log = originalConsoleMethods.log;
      console.warn = originalConsoleMethods.warn;
      console.error = originalConsoleMethods.error;
      originalConsoleMethods = null;
    }
  };
}

const DyvixCommandMenu = React.forwardRef<
  HTMLDivElement,
  DyvixCommandMenuProps
>(
  (
    {
      autoScroll = true,
      triggerKey = '`',
      showOnRender = true,
      draggable = true,
      background,
      color,
      className,
      commands,
      headerText,
      welcomeMessage = [
        'Welcome to Dyvix UI Console',
        'Type "help" to see available commands.'
      ],
      theme,
      overrides,
      animation = 'fade',
      timeline,
      style,
      ...rest
    },
    ref
  ) => {
    const internalRef = React.useRef<HTMLDivElement | null>(null);
    const addedToTimeLineRef = React.useRef<{
      timeline: gsap.core.Timeline | null;
      theme: string | null;
      animation: string | null;
    } | null>(null);
    const previousFocusRef = React.useRef<HTMLElement | null>(null);
    const [logs, setLogs] = React.useState<DyvixLog[]>(() => {
      if (!welcomeMessage) return [];

      const messages = Array.isArray(welcomeMessage)
        ? welcomeMessage
        : [welcomeMessage];

      return messages.map((msg) => ({
        id: `welcome-${Math.random().toString(36).substring(2, 9)}`,
        type: 'Log',
        text: msg,
        timestamp: null
      }));
    });
    const logContainerRef = React.useRef<HTMLDivElement>(null);
    const inputRef = React.useRef<HTMLInputElement>(null);
    const [configs, SetConfig] = React.useState({});
    const [visibility, SetVisibility] = React.useState<boolean>(true);
    const [status, SetStatus] = React.useState<'entering' | 'leaving'>(() =>
      showOnRender ? 'entering' : 'leaving'
    );
    const [backgroundtask, setBackgroundTask] = React.useState<boolean>(false);
    const instanceId = React.useId();

    React.useImperativeHandle(ref, () => internalRef.current as HTMLDivElement);

    const bufferRef = React.useRef<DyvixLog[]>([]);
    const scheduledRef = React.useRef<boolean>(false);
    const isDraggingRef = React.useRef<boolean>(false);
    const dragOffsetRef = React.useRef({ x: 0, y: 0 });

    const currentTheme = (configs as any)['theme'];
    const currentAnimation = animation ? (configs as any)['animation'] : null;

    const handleMouseDown = (e: React.MouseEvent<HTMLElement>) => {
      if ((e.target as HTMLElement).closest('button') || !draggable) return;

      isDraggingRef.current = true;

      if (internalRef.current) {
        const rect = internalRef.current.getBoundingClientRect();

        dragOffsetRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        };
      }
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (!internalRef.current || !isDraggingRef.current) return;

      const x = e.clientX - dragOffsetRef.current.x;
      const y = e.clientY - dragOffsetRef.current.y;

      internalRef.current.style.left = `${x}px`;
      internalRef.current.style.top = `${y}px`;
      internalRef.current.style.margin = '0';
    };
    const handleMouseUp = (e: MouseEvent) => {
      isDraggingRef.current = false;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
    const pushLog = React.useCallback(
      (type: LogType = 'Log', ...args: any[]) => {
        const formattedText = args
          .map((arg) => {
            if (arg instanceof Error) return arg.stack || arg.message;

            if (typeof arg === 'object' && arg !== null) {
              try {
                return JSON.stringify(arg);
              } catch {
                return `[Object]`;
              }
            }
            return String(arg);
          })
          .join(' ');

        bufferRef.current.push({
          id: Math.random().toString(36).substring(2, 9),
          text: formattedText,
          type: type,
          timestamp: new Date().toLocaleTimeString()
        });

        if (scheduledRef.current) return;
        scheduledRef.current = true;

        queueMicrotask(() => {
          scheduledRef.current = false;
          const batch = bufferRef.current.splice(0);
          if (batch.length > 0) {
            setLogs((prev) => [...prev, ...batch]);
          }
        });
      },
      []
    );
    React.useEffect(() => {
      const unsubscribeConsoleLogs = subscribeToConsoleLogs(pushLog);

      const handleGlobalError = (e: ErrorEvent) => {
        pushLog(
          'Error',
          `[CRASH] ${e.message} (${e.filename}:${e.lineno}:${e.colno})`
        );
      };

      const handleUnhandledRejection = (e: PromiseRejectionEvent) => {
        const reason =
          e.reason instanceof Error ? e.reason.message : String(e.reason);
        pushLog('Error', `[UNHANDLED REJECTION] ${reason}`);
      };

      window.addEventListener('error', handleGlobalError);
      window.addEventListener('unhandledrejection', handleUnhandledRejection);

      return () => {
        window.removeEventListener('error', handleGlobalError);
        window.removeEventListener(
          'unhandledrejection',
          handleUnhandledRejection
        );
        unsubscribeConsoleLogs();
      };
    }, [pushLog]);
    React.useEffect(() => {
      if (!visibility || status !== 'entering') return;
      const raf = requestAnimationFrame(() => {
        if (!previousFocusRef.current) {
          previousFocusRef.current =
            document.activeElement as HTMLElement | null;
        }

        inputRef.current?.focus();
      });
      return () => cancelAnimationFrame(raf);
    }, [visibility, status]);

    React.useEffect(() => {
      if (visibility) return;

      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
    }, [visibility]);
    React.useEffect(() => {
      async function validate() {
        const validator = await ValidateCommandMenu(
          commands,
          animation,
          theme,
          SetConfig,
          instanceId
        );

        if (validator.status === GuardStatus.Error) {
          return EvaluateFailure(validator.error, validator.status);
        }
      }

      validate();

      return () => {
        const key = `DYVIX_${Version['version']}_command-menu_theme_${instanceId}`;
        const ele = document.getElementById(key);
        if (ele) ele.remove();
      };
    }, [animation, theme]);
    useGSAP(
      () => {
        if (!internalRef.current) return;

        if (!showOnRender && !backgroundtask) {
          gsap.set(internalRef.current, {
            autoAlpha: 0
          });

          return;
        }

        if (!currentAnimation) {
          if (status === 'leaving') {
            if (backgroundtask) return;

            SetVisibility(false);
          }

          return;
        }

        const duration = currentAnimation['default-duration'] ?? 0.3;
        const ease = currentAnimation.ease ?? 'power2.out';

        if (timeline) {
          const activeTheme = theme ?? null;
          const activeAnim = animation ?? null;
          const isCompleted =
            addedToTimeLineRef.current?.theme === activeTheme &&
            addedToTimeLineRef.current?.animation === activeAnim &&
            addedToTimeLineRef.current.timeline === timeline
            ;

          if (status === 'entering') {
            if (!isCompleted) {
              addedToTimeLineRef.current = {
                timeline: timeline,
                theme: activeTheme || null,
                animation: activeAnim || null
              };

              const enterTween = gsap.fromTo(
                internalRef.current,
                { autoAlpha: 0, ...currentAnimation.from },
                { autoAlpha: 1, ...currentAnimation.to }
              );
              timeline.add(enterTween);
            }
          } else if (status === 'leaving') {
            const leavingTween = gsap.timeline().to(internalRef.current, {
              autoAlpha: 0,
              ...currentAnimation.from,
              duration: duration,
              ease: ease,
              onComplete: () => {
                if (backgroundtask) return;
                SetVisibility(false);
              }
            });
            timeline.add(leavingTween, '+=0');
            addedToTimeLineRef.current = null;
          }
          return;
        }
        gsap.killTweensOf(internalRef.current);
        if (status === 'entering') {
          SetVisibility(true);
          gsap.fromTo(
            internalRef.current,
            { autoAlpha: 0, ...currentAnimation.from },
            { autoAlpha: 1, ...currentAnimation.to, duration, ease }
          );
        } else {
          gsap.to(internalRef.current, {
            autoAlpha: 0,
            ...currentAnimation.from,
            duration: duration,
            ease: ease,
            onComplete: () => {
              if (backgroundtask) return;
              SetVisibility(false);
            }
          });
        }
      },
      {
        scope: internalRef,
        dependencies: [
          currentAnimation,
          theme ?? null,
          status,
          timeline,
          visibility
        ]
      }
    );
    React.useEffect(() => {
      if (!logContainerRef.current || !autoScroll) return;

      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }, [logs, autoScroll]);

    React.useEffect(() => {
      if (!triggerKey) return;

      const handleKeydown = (e: KeyboardEvent) => {
        const isInputFocused = document.activeElement === inputRef.current;
        if (
          e.key.toLowerCase() === triggerKey.toLowerCase() &&
          !isInputFocused
        ) {
          e.preventDefault();
          setBackgroundTask(true);

          const nextStatus = status === 'leaving' ? 'entering' : 'leaving';
          if (nextStatus === 'entering') {
            previousFocusRef.current =
              document.activeElement as HTMLElement | null;

            SetVisibility(true);
          }

          SetStatus(nextStatus);
        }
      };

      window.addEventListener('keydown', handleKeydown);

      return () => window.removeEventListener('keydown', handleKeydown);
    }, [triggerKey, status]);

    const handelContainerClick = () => {
      inputRef.current?.focus();
    };

    const executeAction = (cmd: string) => {
      const [splitCommand, ...args] = cmd.split(/\s+/);

      pushLog('Log', cmd);
      if (!splitCommand) {
        return;
      }
      const allCommands = [...defaultCommands, ...(commands || [])];

      const action = allCommands?.find(
        (command) =>
          command.name === splitCommand ||
          command.aliases?.includes(splitCommand)
      );

      if (!action) {
        pushLog('Error', `Unknown command: ${splitCommand}`);
        return;
      }
      if (action.name === 'clear') {
        setLogs([]);
        bufferRef.current = [];
        return;
      }
      const context: CommandContext = {
        clearLogs: () => setLogs([]),
        printOutput: (message, type = 'Log') => pushLog(type, message),
        commands: allCommands
      };

      try {
        const result = action.execute(args, context);

        if (typeof result === 'string') {
          pushLog('Log', result);
        } else if (result instanceof Promise) {
          result
            .then((asyncResult) => {
              if (typeof asyncResult === 'string') {
                pushLog('Log', asyncResult);
              }
            })
            .catch((asyncError) => {
              pushLog('Error', `Command error: ${asyncError}`);
            });
        }
      } catch (error) {
        pushLog('Error', `Command error: ${error}`);
      }
    };

    const handleInputSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        const command = e.currentTarget.value.trim();
        if (!command) return;

        executeAction(command);
        e.currentTarget.value = '';
      }
    };

    const { wrapperProps, elementProps } = SmartPropsSplitting({
      style,
      ...rest
    });

    const { style: splitElementStyles, ...restElementProps } = elementProps;
    const titleId = `${instanceId}-title`;

    const props = {
      ...restElementProps,
      className: ConstructClasses(
        'dyvix-command-menu',
        !currentTheme?.class ? 'dyvix-command-menu-default' : '',
        currentTheme?.class,
        className
      ),
      role: 'region',
      'aria-labelledby': titleId,
      style: {
        ...splitElementStyles
      }
    };

    const combinedWrapperStyle = {
      ...wrapperProps.style,
      ...{
        ...(background && {
          '--dyvix-command-menu-bg': background,
          '--dyvix-command-menu-container-bg': background,
          '--dyvix-command-menu-header-bg': background,
          '--dyvix-command-menu-hover-border-color': background,
          '--dyvix-command-menu-border-color': background
        }),
        ...(color && { '--dyvix-command-menu-color': color })
      },
      ...overrides
    };

    return (
      <>
        {visibility && (
          <div
            className="dyvix-command-menu-wrapper"
            ref={internalRef}
            {...wrapperProps}
            style={combinedWrapperStyle}
          >
            <div {...props}>
              <div
                className="dyvix-command-menu-header"
                onMouseDown={handleMouseDown}
              >
                <h1 id={titleId}>{headerText ?? 'Console'}</h1>
                <button
                  type="button"
                  aria-label="Close console"
                  onClick={() => {
                    setBackgroundTask(false);
                    SetStatus('leaving');
                  }}
                >
                  X
                </button>
              </div>
              <div
                className="dyvix-command-menu-container"
                ref={logContainerRef}
                onClick={handelContainerClick}
              >
                <div
                  role="log"
                  aria-label="Console output"
                  aria-relevant="additions"
                  aria-atomic="false"
                >
                  {logs.map((log: DyvixLog) => {
                    return (
                      <div
                        key={log.id}
                        className={`dyvix-command-menu-${log.type.toLocaleLowerCase()} dyvix-command-menu-item`}
                      >
                        {log?.timestamp && (
                          <span style={{ opacity: 0.7 }}>
                            [{log.timestamp}]
                          </span>
                        )}
                        <span
                          style={{
                            whiteSpace: 'pre-wrap',
                            fontFamily: 'monospace'
                          }}
                        >
                          {log.text}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <input
                  className={`dyvix-command-menu-button`}
                  type="text"
                  aria-label="Console command"
                  ref={inputRef}
                  onKeyDown={handleInputSubmit}
                />
              </div>
            </div>
          </div>
        )}
      </>
    );
  }
);

export default DyvixCommandMenu;
