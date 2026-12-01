import React from 'react';

/**
 * Button component modeled after the Figma Design System (Buttons 57:1419).
 * Variants: primary (#292929), brand (warmth-600), secondary, outline, ghost
 * Sizes: sm, md, lg
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  pill = false,
  className = '',
  disabled = false,
  type = 'button',
  onClick,
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold tracking-tight transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99]';

  const variants = {
    primary: 'bg-[#292929] hover:bg-[#0B0B0B] text-white focus:ring-[#292929]/30 shadow-sm',
    brand: 'bg-warmth-600 hover:bg-warmth-700 text-white focus:ring-warmth-500/30 shadow-sm',
    secondary: 'bg-stone-100 hover:bg-stone-200 text-[#292929] focus:ring-stone-300',
    outline: 'bg-white border border-stone-300 hover:border-[#292929] text-[#292929] focus:ring-stone-300',
    ghost: 'bg-transparent hover:bg-stone-100 text-[#292929] focus:ring-stone-200',
  };

  const sizes = {
    sm: 'h-[32px] px-3 text-xs',
    md: 'h-[42px] px-5 text-sm',
    lg: 'h-[50px] px-6 text-sm',
  };

  const radius = pill ? 'rounded-full' : 'rounded-[8px]';

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${radius} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
