import React from 'react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  onClick,
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-sans font-medium rounded-btn transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-weave disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-ocean text-ink-light hover:bg-weave',
    secondary: 'border border-ocean text-ocean bg-transparent hover:bg-ocean hover:text-ink-light',
  };

  const sizes = {
    sm: 'px-3.5 py-2 text-sm',
    md: 'px-5 py-3 text-base',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
