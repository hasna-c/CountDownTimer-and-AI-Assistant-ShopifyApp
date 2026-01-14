import React from 'react';

export const Badge = React.forwardRef(({ className = '', children, ...props }, ref) => (
  <span
    ref={ref}
    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${className}`}
    {...props}
  >
    {children}
  </span>
));

Badge.displayName = 'Badge';
