import React from 'react';

export default function Card({
  children,
  padding = 'md',
  className = '',
  ...props
}) {
  const pad = padding === 'lg' ? 'p-8' : 'p-6';

  return (
    <div
      className={`bg-cream border border-beige rounded-card ${pad} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
