import React from 'react';
import './dependencies/style/style.css';
import { ConstructClasses, SmartPropsSplitting } from '../../utils/utils';
import type { DyvixMarqueeItemProps } from './dependencies/marquee.types';

const DyvixMarqueeItem = React.forwardRef<
  HTMLDivElement,
  DyvixMarqueeItemProps
>(({ children, className, href, onClick, style, ...rest }, ref) => {
  const { wrapperProps, elementProps } = SmartPropsSplitting({
    style,
    ...rest
  });

  const { style: splitElementStyles, ...restElementProps } = elementProps;
  const { style: splitWrapperStyles, ...restWrapperProps } = wrapperProps;
  const isClickableDiv = Boolean(onClick && !href);

  const props = {
    className: ConstructClasses('dyvix-marquee-item', className),
    ...(href && { href: href }),
    ...(onClick && { onClick: onClick }),
    ...(isClickableDiv && {
      tabIndex: 0,
      role: 'button',
      onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.(e as unknown as React.MouseEvent<HTMLElement>);
        }
      }
    }),
    ...(splitElementStyles && { style: splitElementStyles }),
    ...restElementProps
  };

  const Component = href ? 'a' : 'div';

  return (
    <div
      className="dyvix-marquee-item-wrapper"
      ref={ref}
      {...restWrapperProps}
      style={{ ...splitWrapperStyles }}
    >
      <Component {...props}>{children}</Component>
    </div>
  );
});

export default DyvixMarqueeItem;
