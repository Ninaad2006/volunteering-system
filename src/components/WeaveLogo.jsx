import React from 'react';

/**
 * WeaveLogo — Inline SVG mark using currentColor.
 * Single-stroke angular peak with inner ridge and small filled node at the apex.
 */
export default function WeaveLogo({ className = '', size = 30 }) {
  const height = size;
  const width = Math.round(size * 2);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 56 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="weave logo"
      role="img"
    >
      <path
        d="M5 23L28 6L51 23"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 23L28 16.5L51 23"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="28" cy="6" r="3" fill="currentColor" />
    </svg>
  );
}
