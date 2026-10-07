import React from 'react';

/**
 * Standard container wrapper with uniform max-width and responsive horizontal padding.
 */
export default function Container({
  as: Component = 'div',
  className = '',
  children,
  ...props
}) {
  return (
    <Component
      className={`w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
