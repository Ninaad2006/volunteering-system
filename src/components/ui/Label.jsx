import React from 'react';

export default function Label({ children, className = '', htmlFor, ...props }) {
  return (
    <label
      htmlFor={htmlFor}
      className={`block text-xs uppercase tracking-[0.08em] font-sans text-ocean ${className}`}
      {...props}
    >
      {children}
    </label>
  );
}
