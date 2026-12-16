import React from 'react';

// ============================================================================
// TASTE-SKILL PRECISION CARD (2px lift, crisp hairline step, ZERO 3D tilt/glare)
// ============================================================================
export default function TiltCard3D({
  children,
  className = '',
  interactive = true,
  onClick,
}) {
  return (
    <article
      onClick={onClick}
      className={`ts-card ${interactive ? 'ts-card--interactive' : ''} relative h-full ${className}`}
    >
      {children}
    </article>
  );
}
