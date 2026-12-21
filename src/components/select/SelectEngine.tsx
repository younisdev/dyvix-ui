import './dependencies/style/styles.css';
import React, { forwardRef, useEffect } from 'react';
import gsap from 'gsap';
import type { DyvixSelectEngineProps } from './dependencies/select.types';
import { ConstructClasses } from '../../utils/utils';

const SelectEngine = forwardRef<HTMLUListElement, DyvixSelectEngineProps>(
  (
    {
      elements = [],
      is_open,
      is_rendered,
      controller,
      activeIndex,
      disabled = false,
      inputRef,
      OnChangeCallback,
      background,
      className,
      listboxId,
      listboxLabel,
      activeOptionId,
      style
    },
    ref
  ) => {
    const itemsRef = React.useRef<(HTMLLIElement | null)[]>([]);

    function ChangeValue(value: string | number) {
      if (value === null || value === undefined) {
        return;
      }

      if (inputRef.current) {
        inputRef.current.value = String(value);
      }
      controller((prevData) => ({
        ...prevData,
        is_open: false,
        activeIndex: -1
      }));

      OnChangeCallback(value);
    }

    React.useLayoutEffect(() => {
      if (!ref || typeof ref === 'function' || !ref.current) return;

      const dropdown = ref.current;
      gsap.killTweensOf(dropdown);
      if (is_open) {
        gsap.fromTo(
          dropdown,
          {
            height: 0,
            opacity: 0
          },
          {
            height: 'auto',
            opacity: 1,
            duration: 0.5,
            ease: 'power2.inOut',
            overwrite: 'auto'
          }
        );
      } else {
        gsap.to(dropdown, {
          height: 0,
          opacity: 0,
          duration: 0.3,
          ease: 'power2.inOut',
          overwrite: 'auto'
        });
      }
      return () => {
        gsap.killTweensOf(dropdown);
      };
    }, [is_open, elements]);

    useEffect(() => {
      if (activeIndex >= 0) {
        itemsRef.current[activeIndex]?.scrollIntoView?.({ block: 'nearest' });
      }
    }, [activeIndex]);
    return (
      <>
        {is_rendered && (
          <ul
            className={ConstructClasses(
              'dyvix-select-dropdown',
              'dyvix-dropdown-default',
              className
            )}
            id={listboxId}
            aria-label={listboxLabel ?? 'Options'}
            role="listbox"
            ref={ref}
            aria-disabled={disabled}
            aria-hidden={!is_open}
            style={
              {
                ...(background && {
                  '--dyvix-select-dropdown-bg': background
                }),
                ...style,
                pointerEvents: is_open ? 'auto' : 'none'
              } as React.CSSProperties
            }
          >
            {elements.map((element, index) => (
              <li
                role="option"
                className="dyvix-select-dropdown-item"
                ref={(ele) => {
                  itemsRef.current[index] = ele;
                }}
                aria-selected={index === activeIndex}
                key={`${element}-${index}`}
                data-active={index === activeIndex}
                onMouseDown={(e) => {
                  e.preventDefault();
                  ChangeValue(element);
                }}
                onMouseEnter={() => {
                  controller((prevData) => ({
                    ...prevData,
                    activeIndex: index
                  }));
                }}
                {...(index === activeIndex && { id: activeOptionId })}
              >
                {element}
              </li>
            ))}
            {is_open && elements.length === 0 && (
              <li
                role="option"
                key={404}
                style={{
                  fontSize: '.5rem',
                  color: '#888',
                  textAlign: 'center'
                }}
              >
                Not Found!
              </li>
            )}
          </ul>
        )}
      </>
    );
  }
);

export default SelectEngine;
