import React, { useRef, useState } from 'react';

interface Tilt3DProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  idleAnimation?: 'sway' | 'breath' | 'none';
  idleDelayMs?: number;
  onClick?: () => void;
  asButton?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

/**
 * Interactive 3D perspective card/option (Desktop Mouse + Mobile Touch):
 * - While idle: gently moves/floats with subtle GPU-only 3D breathing animation.
 * - On pointer/touch: pressing bottom-right corner lifts top-left corner in 3D space
 *   (and symmetrically for every corner) with subtle specular sheen.
 */
export const Tilt3D: React.FC<Tilt3DProps> = ({
  children,
  className = '',
  maxTilt = 10,
  idleAnimation = 'sway',
  idleDelayMs = 0,
  onClick,
  asButton = false,
  disabled = false,
  type = 'button',
}) => {
  const containerRef = useRef<HTMLDivElement & HTMLButtonElement>(null);
  const [active, setActive] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const applyTiltFromPoint = (clientX: number, clientY: number) => {
    if (disabled || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    // Normalize coordinates from -1 (top/left) to +1 (bottom/right)
    const nx = Math.max(-1, Math.min(1, (x / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, (y / rect.height) * 2 - 1));

    // Bottom-right pointer (+1, +1) -> negative rotateX & negative rotateY
    // physically lifts the top-left corner (+Z) toward the viewer!
    const rx = -ny * maxTilt;
    const ry = -nx * maxTilt;

    const gx = 50 - nx * 38;
    const gy = 50 - ny * 38;

    setTilt({ rx, ry, gx, gy });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    applyTiltFromPoint(e.clientX, e.clientY);
  };

  const handleMouseEnter = () => {
    if (!disabled) setActive(true);
  };

  const handleMouseLeave = () => {
    setActive(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (disabled || e.touches.length === 0) return;
    setActive(true);
    applyTiltFromPoint(e.touches[0].clientX, e.touches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    if (disabled || e.touches.length === 0) return;
    applyTiltFromPoint(e.touches[0].clientX, e.touches[0].clientY);
  };

  const handleTouchEnd = () => {
    setActive(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const idleClass =
    !active && !disabled
      ? idleAnimation === 'sway'
        ? 'animate-idle-sway'
        : idleAnimation === 'breath'
          ? 'animate-idle-breath'
          : ''
      : '';

  const dynamicStyle: React.CSSProperties = active
    ? {
        transform: `perspective(1000px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translate3d(0, -4px, 10px) scale3d(1.015, 1.015, 1.015)`,
        transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 200ms ease',
      }
    : {
        animationDelay: `${idleDelayMs}ms`,
        transition: 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 300ms ease',
      };

  const sheenOverlay = active && (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-80 transition-opacity duration-200"
      style={{
        background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.06) 45%, transparent 72%)`,
      }}
    />
  );

  if (asButton) {
    return (
      <button
        ref={containerRef}
        type={type}
        disabled={disabled}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={dynamicStyle}
        className={`relative transform-gpu ${idleClass} ${className}`}
      >
        {children}
        {sheenOverlay}
      </button>
    );
  }

  return (
    <div
      ref={containerRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={dynamicStyle}
      className={`relative transform-gpu ${idleClass} ${className}`}
    >
      {children}
      {sheenOverlay}
    </div>
  );
};
