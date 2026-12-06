import React from 'react';

export default function Input({ className = '', ...props }) {
  return (
    <input
      className={`w-full border border-beige bg-cream text-ocean rounded-btn px-3.5 py-2.5 text-base font-sans placeholder:text-ocean/50 focus:ring-2 focus:ring-weave focus:outline-none transition-colors duration-150 ${className}`}
      {...props}
    />
  );
}
