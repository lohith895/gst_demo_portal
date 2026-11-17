import React from 'react';

/**
 * Modern, crisp dotted spinner component.
 * Supports:
 * - variant="dots" (default): 8-dot circular rotating loader with graduated opacities
 * - variant="ring": rotating border-dotted circular ring
 * - variant="pulse": 3-dot pulsating wave loader
 * 
 * Props:
 * - size: number (default: 28)
 * - color: string (default: '#18436B' - GST Portal Navy)
 * - text: string (optional loading text e.g. "Loading...")
 * - variant: 'dots' | 'ring' | 'pulse' (default: 'dots')
 * - fullPage: boolean (if true, centers in a full-height container)
 */
export default function DottedSpinner({
  size = 28,
  color = '#18436B',
  text = '',
  variant = 'dots',
  fullPage = false,
  style = {}
}) {
  const numericSize = typeof size === 'number' ? size : parseInt(size, 10) || 28;

  // 8 dots positioned uniformly around a 36x36 coordinate grid
  // Center is (18, 18), Radius = 11.5
  const center = 18;
  const radius = 11.5;
  const dotRadius = Math.max(1.8, numericSize / 11);
  const dots = [
    { angle: 0, opacity: 1.0 },
    { angle: 45, opacity: 0.88 },
    { angle: 90, opacity: 0.75 },
    { angle: 135, opacity: 0.62 },
    { angle: 180, opacity: 0.50 },
    { angle: 225, opacity: 0.38 },
    { angle: 270, opacity: 0.25 },
    { angle: 315, opacity: 0.15 },
  ];

  const renderSpinnerGraphic = () => {
    if (variant === 'ring') {
      return (
        <div
          style={{
            width: `${numericSize}px`,
            height: `${numericSize}px`,
            borderRadius: '50%',
            border: `${Math.max(2.5, numericSize / 9)}px dotted ${color}`,
            animation: 'gstDottedSpin 1.1s linear infinite',
            boxSizing: 'border-box',
            display: 'inline-block'
          }}
        />
      );
    }

    if (variant === 'pulse') {
      return (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: `${Math.max(3, numericSize / 6)}px` }}>
          {[0, 1, 2].map((idx) => (
            <span
              key={idx}
              style={{
                width: `${Math.max(5, numericSize / 4)}px`,
                height: `${Math.max(5, numericSize / 4)}px`,
                borderRadius: '50%',
                backgroundColor: color,
                display: 'inline-block',
                animation: 'gstDotPulse 1.2s infinite ease-in-out both',
                animationDelay: `${idx * 0.18}s`
              }}
            />
          ))}
        </div>
      );
    }

    // Default: 'dots' (8-dot circular spinner)
    return (
      <svg
        width={numericSize}
        height={numericSize}
        viewBox="0 0 36 36"
        style={{
          display: 'inline-block',
          animation: 'gstDottedSpin 0.85s linear infinite',
          transformOrigin: 'center center'
        }}
      >
        {dots.map((dot, index) => {
          const rad = (dot.angle * Math.PI) / 180;
          const cx = (center + radius * Math.cos(rad)).toFixed(2);
          const cy = (center + radius * Math.sin(rad)).toFixed(2);
          return (
            <circle
              key={index}
              cx={cx}
              cy={cy}
              r={dotRadius}
              fill={color}
              opacity={dot.opacity}
            />
          );
        })}
      </svg>
    );
  };

  const content = (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: text ? 'column' : 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: text ? '10px' : '6px',
        ...style
      }}
    >
      {renderSpinnerGraphic()}
      {text && (
        <span
          style={{
            fontSize: `${Math.max(12, Math.round(numericSize * 0.44))}px`,
            color: '#475569',
            fontWeight: 500,
            letterSpacing: '0.25px',
            fontFamily: "'Inter', sans-serif"
          }}
        >
          {text}
        </span>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh',
          padding: '40px 20px',
          width: '100%'
        }}
      >
        {content}
      </div>
    );
  }

  return content;
}

