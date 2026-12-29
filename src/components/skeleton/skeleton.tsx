import React from 'react';
import './dependencies/style/style.css';
import { EvaluateFailure, GuardStatus } from '../../utils/DyvixGuard';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import Version from '../../../package.json';
import type {
  DyvixSkeletonWrapperProps,
  SkeletonElementProps
} from './dependencies/skeleton.types';
import skeletonTags from './dependencies/skeleton-tags.json';
import { ConstructClasses } from '../../utils/utils';
import { ValidateSkeleton } from './validation';

const TRANSPARENT_PIXEL =
  'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
const EXCLUDE_TAGS = new Set(skeletonTags.excludeTags ?? []);
const SKIP_SUBTREE_TAGS = new Set(skeletonTags.skipSubtreeTags ?? []);
const VOID_TAGS = new Set(skeletonTags.voidTags ?? []);

const DyvixSkeletonWrapper = React.forwardRef<
  HTMLDivElement,
  DyvixSkeletonWrapperProps
>(
  (
    {
      children,
      className,
      animation,
      skeletonAnimation = 'shimmer',
      timeline,
      depth = 'auto',
      hideIds,
      keepIds,
      loading = true,
      style,
      ...rest
    },
    ref
  ) => {
    const internalRef = React.useRef<HTMLDivElement | null>(null);
    const [animationReady, setAnimationReady] = React.useState(false);
    const addedToTimelineRef = React.useRef<{
      timeline: gsap.core.Timeline | null;
      animation: string | null;
      phase: 'enter' | 'exit';
    } | null>(null);

    React.useImperativeHandle(ref, () => internalRef.current as HTMLDivElement);

    const [showSkeleton, setShowSkeleton] = React.useState(loading);
    const [configs, SetConfig] = React.useState({});
    const instanceId = React.useId();

    const isSkeletonElement = (
      node: React.ReactNode
    ): node is React.ReactElement<SkeletonElementProps> =>
      React.isValidElement<SkeletonElementProps>(node);

    React.useLayoutEffect(() => {
      if (loading) {
        setShowSkeleton(true);
      }
    }, [loading]);

    React.useEffect(() => {
      let cancelled = false;
      async function validate() {
        if (!animation) {
          setAnimationReady(true);
          return;
        }
        setAnimationReady(false);

        const validator = await ValidateSkeleton(
          animation,
          SetConfig,
          instanceId
        );
        if (cancelled) return;

        if (validator.status === GuardStatus.Error) {
          return EvaluateFailure(validator.error, validator.status);
        }

        setAnimationReady(true);
      }

      validate();
      return () => {
        cancelled = true;
      };
    }, [animation]);

    const currentAnimation = animation ? (configs as any)['animation'] : null;

    useGSAP(
      () => {
        const root = internalRef.current;
        if (!root || !showSkeleton || !animationReady) return;

        const targets = Array.from(
          root.querySelectorAll<HTMLElement>(
            '.dyvix-skeleton-overlay, .dyvix-skeleton-text'
          )
        ).filter((element) => {
          return !element.parentElement?.closest('.dyvix-skeleton-overlay');
        });
        if (targets.length === 0 || !currentAnimation) {
          if (!loading) setShowSkeleton(false);
          return;
        }

        const duration = currentAnimation?.['default-duration'];
        const ease = currentAnimation?.ease;

        if (loading) {
          if (timeline) {
            const prev = addedToTimelineRef.current;

            if (
              prev?.animation === animation &&
              prev?.phase === 'enter' &&
              prev.timeline === timeline
            )
              return;
            timeline.fromTo(targets, currentAnimation?.from, {
              ...currentAnimation.to,
              duration,
              ease,
              stagger: 0.025
            });

            addedToTimelineRef.current = {
              animation: animation || null,
              phase: 'enter',
              timeline: timeline
            };
          } else {
            gsap.fromTo(targets, currentAnimation?.from, {
              ...currentAnimation.to,
              duration,
              ease,
              stagger: 0.025
            });
          }
        } else {
          if (timeline) {
            const prev = addedToTimelineRef.current;

            if (
              prev?.animation === animation &&
              prev?.phase === 'exit' &&
              prev.timeline === timeline
            )
              return;

            timeline.to(targets, {
              ...currentAnimation.from,
              duration,
              ease,
              stagger: 0.025,
              onComplete: () => {
                setShowSkeleton(false);
              }
            });
            addedToTimelineRef.current = {
              animation: animation || null,
              phase: 'exit',
              timeline: timeline
            };
          } else {
            gsap.to(targets, {
              ...currentAnimation.from,
              duration,
              ease,
              stagger: 0.025,
              onComplete: () => {
                setShowSkeleton(false);
              }
            });
          }
        }
      },
      {
        scope: internalRef,
        dependencies: [
          loading,
          showSkeleton,
          animationReady,
          currentAnimation,
          timeline
        ],
        revertOnUpdate: true
      }
    );

    const compliedChildren = React.useMemo(() => {
      if (depth === -1 || showSkeleton === false) return children;
      const maxDepth = Math.max(0, depth === 'auto' ? 0 : depth);
      const hideSet = new Set(hideIds ?? []);
      const keepSet = new Set(keepIds ?? []);
      const hasKeep = Boolean(keepIds && keepIds.length > 0);
      const hasHide = Boolean(hideIds && hideIds.length > 0);
      const overlayDescendants = (
        node: React.ReactNode,
        currentDepth: number,
        insideKeptTarget = false
      ): React.ReactNode => {
        if (
          node === null ||
          node === undefined ||
          typeof node === 'boolean' ||
          typeof node === 'bigint'
        ) {
          return node;
        }

        if (typeof node === 'string' || typeof node === 'number') {
          if (hasKeep && !insideKeptTarget) return node;
          if (!String(node).trim()) return node;
          return (
            <span className="dyvix-skeleton-text" aria-hidden="true">
              {node}
            </span>
          );
        }

        if (currentDepth > maxDepth && depth !== 'auto') return node;
        if (Array.isArray(node)) {
          return node.map((child, idx) => (
            <React.Fragment key={(child as React.ReactElement)?.key ?? idx}>
              {overlayDescendants(child, currentDepth, insideKeptTarget)}
            </React.Fragment>
          ));
        }

        if (!isSkeletonElement(node)) {
          return node;
        }

        if (node.type === React.Fragment) {
          return overlayDescendants(
            node.props.children,
            currentDepth,
            insideKeptTarget
          );
        }

        const { id, className: elClassName, children: elChildren } = node.props;
        const elementType = node.type;
        const isHiddenTarget = Boolean(id && hideSet.has(id));
        const isKeptTarget = Boolean(id && keepSet.has(id));
        const inheritsKeep = insideKeptTarget || isKeptTarget;
        // ignore hidden targets
        if (hasHide && isHiddenTarget) {
          return node;
        }
        const tagName =
          typeof elementType === 'string' ? elementType.toLowerCase() : null;
        const isExcluded = tagName !== null && EXCLUDE_TAGS.has(tagName);
        const isSkipped = tagName !== null && SKIP_SUBTREE_TAGS.has(tagName);
        const isVoid = tagName !== null && VOID_TAGS.has(tagName);
        if (isSkipped) {
          return node;
        }
        const nextChildren =
          !isVoid && elChildren !== undefined
            ? overlayDescendants(elChildren, currentDepth + 1, inheritsKeep)
            : undefined;
        const isExcludedByHide = hasHide && isHiddenTarget;
        const isAllowedByKeep = !hasKeep || inheritsKeep;
        const shouldSkeletonize = tagName !== null;
        const withinDepth = depth === 'auto' || currentDepth <= maxDepth;
        const shouldOverlay =
          withinDepth &&
          !isExcludedByHide &&
          isAllowedByKeep &&
          shouldSkeletonize;

        if (isExcluded) {
          return React.cloneElement(node, {
            children: nextChildren
          });
        }

        return React.cloneElement(node, {
          ...(isVoid ? {} : { children: nextChildren }),
          ...(shouldOverlay
            ? {
                'aria-hidden': true,
                className: ConstructClasses(
                  'dyvix-skeleton-overlay',
                  elClassName
                ),
                ...(tagName === 'img'
                  ? {
                      src: TRANSPARENT_PIXEL,
                      srcSet: undefined,
                      alt: ''
                    }
                  : {})
              }
            : {})
        } as Partial<SkeletonElementProps>);
      };

      return React.Children.toArray(children).map((decendant) =>
        overlayDescendants(decendant, 0)
      );
    }, [children, depth, hideIds, keepIds, showSkeleton]);

    return (
      <div
        className={ConstructClasses('dyvix-skeleton-wrapper', className)}
        ref={internalRef}
        {...rest}
        style={{
          ...style,
          ...{
            '--dyvix-skeleton-animation': `dyvix-skeleton-${skeletonAnimation}`
          }
        }}
        aria-busy={loading}
      >
        {compliedChildren}
      </div>
    );
  }
);
export default DyvixSkeletonWrapper;
