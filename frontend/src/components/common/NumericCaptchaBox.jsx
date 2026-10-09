import React, { useState, useEffect } from 'react';
import { Volume2, RotateCw } from 'lucide-react';

/**
 * Generate a random 6-digit strictly numerical captcha
 */
export function generateNumericCaptchaCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * 8 Distinct Authentic GST Numerical Captcha Types:
 * 0: Classic GST Horizontal Pinstripes with Red Strikethrough
 * 1: Security Crosshatch Grid with Diagonal Crimson Slash
 * 2: Dual Sine Wave Harmonic Distortion
 * 3: Dense Speckled Noise Matrix with Dashed Guideline
 * 4: 45-degree Diagonal Hatching with Twin Offset Red & Charcoal Track
 * 5: Zigzag Sawtooth Interference with Micro-Perforations
 * 6: Concentric Security Rings with Transverse Red Beam
 * 7: Millimeter Graph Paper Grid with Crossing Security X-Vectors
 */
export default function NumericCaptchaBox({ code, onRefresh, onAutoFill }) {
  // Start with a random style 0 to 7
  const [styleType, setStyleType] = useState(() => Math.floor(Math.random() * 8));
  const [digitVariations, setDigitVariations] = useState([]);

  // Every time code changes or component mounts, guarantee a DIFFERENT style type from the previous one!
  useEffect(() => {
    setStyleType(prev => {
      const step = 1 + Math.floor(Math.random() * 7); // between 1 and 7 (never 0, so never repeats same style)
      return (prev + step) % 8;
    });

    const fontFamilies = [
      'Times New Roman, serif',
      'Georgia, serif',
      'Courier New, monospace',
      'Arial, Helvetica, sans-serif',
      'Trebuchet MS, sans-serif',
      'Verdana, sans-serif',
      'Palatino, serif'
    ];

    // Generate per-digit jitter, rotation, font family, and scale for all 6 digits
    const variations = (code || '').split('').map(() => ({
      rotate: (Math.random() * 18 - 9).toFixed(1), // -9deg to +9deg
      yOffset: (Math.random() * 6 - 3).toFixed(1), // -3px to +3px
      fontSize: (21 + Math.random() * 5).toFixed(1), // 21px to 26px
      fontFamily: fontFamilies[Math.floor(Math.random() * fontFamilies.length)],
      fontWeight: [700, 800, 900][Math.floor(Math.random() * 3)],
      letterSpacing: (Math.random() * 2 + 1).toFixed(1) + 'px'
    }));
    setDigitVariations(variations);
  }, [code]);

  const handleAudio = (e) => {
    e.stopPropagation();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance((code || '').split('').join(' . '));
      utter.rate = 0.7;
      utter.pitch = 1.0;
      window.speechSynthesis.speak(utter);
    } else {
      alert(`Captcha numbers: ${(code || '').split('').join(' ')}`);
    }
  };

  const handleRefreshClick = (e) => {
    e.stopPropagation();
    if (onRefresh) onRefresh();
  };

  // Background style definitions for the 8 types
  const backgroundConfigs = [
    // 0: Classic GST Striped
    {
      bg: 'repeating-linear-gradient(0deg, #E2E8F0, #E2E8F0 2px, #CBD5E1 2px, #CBD5E1 4px)',
      bgSize: 'auto'
    },
    // 1: Crosshatch Grid
    {
      bg: 'radial-gradient(#94A3B8 1px, transparent 1px), #E2E8F0',
      bgSize: '7px 7px'
    },
    // 2: Soft Gradient
    {
      bg: 'linear-gradient(135deg, #E2E8F0 0%, #F1F5F9 50%, #E2E8F0 100%)',
      bgSize: 'auto'
    },
    // 3: Speckled Matrix
    {
      bg: 'radial-gradient(circle, #CBD5E1 1.5px, transparent 1.5px), #F1F5F9',
      bgSize: '5px 5px'
    },
    // 4: Diagonal Hatch
    {
      bg: 'repeating-linear-gradient(45deg, #E2E8F0, #E2E8F0 2px, #CBD5E1 2px, #CBD5E1 5px)',
      bgSize: 'auto'
    },
    // 5: Vertical Silver Perforations
    {
      bg: 'repeating-linear-gradient(90deg, #E2E8F0, #E2E8F0 2px, #F8FAFC 2px, #F8FAFC 5px)',
      bgSize: 'auto'
    },
    // 6: Concentric Security Rings
    {
      bg: 'radial-gradient(ellipse at center, transparent 35%, #CBD5E1 36%, #CBD5E1 38%, transparent 39%, transparent 65%, #94A3B8 66%, #94A3B8 68%, transparent 69%), #EEF2F6',
      bgSize: 'auto'
    },
    // 7: Millimeter Graph Paper
    {
      bg: 'linear-gradient(#CBD5E1 1px, transparent 1px), linear-gradient(90deg, #CBD5E1 1px, transparent 1px), #F8FAFC',
      bgSize: '6px 6px, 6px 6px, auto'
    }
  ];

  const currentBg = backgroundConfigs[styleType % backgroundConfigs.length];

  return (
    <div style={{ display: 'inline-flex', alignItems: 'stretch', verticalAlign: 'middle' }}>
      
      {/* Visual Canvas Box */}
      <div
        title="Click to auto-fill captcha"
        onClick={() => onAutoFill && onAutoFill(code)}
        style={{
          width: '152px',
          height: '42px',
          background: currentBg.bg,
          backgroundSize: currentBg.bgSize,
          border: '1px solid #64748B',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          userSelect: 'none',
          cursor: 'pointer'
        }}
      >
        {/* Type 0: Classic GST Horizontal Pinstripes with Red Strikethrough */}
        {styleType === 0 && (
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <line x1="0" y1="21" x2="152" y2="21" stroke="#DC2626" strokeWidth="2.2" />
            <line x1="0" y1="12" x2="152" y2="12" stroke="#64748B" strokeWidth="1" strokeDasharray="3 3" />
          </svg>
        )}

        {/* Type 1: Crosshatch Grid with Diagonal Crimson Slash */}
        {styleType === 1 && (
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <line x1="0" y1="38" x2="152" y2="4" stroke="#DC2626" strokeWidth="2.2" />
            <line x1="0" y1="22" x2="152" y2="22" stroke="#475569" strokeWidth="1.2" strokeDasharray="4 2" />
          </svg>
        )}

        {/* Type 2: Dual Sine Wave Harmonic Distortion */}
        {styleType === 2 && (
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <path d="M 0 14 Q 38 4 76 22 T 152 16" fill="none" stroke="#DC2626" strokeWidth="2" />
            <path d="M 0 28 Q 38 40 76 24 T 152 28" fill="none" stroke="#2563EB" strokeWidth="1.6" />
          </svg>
        )}

        {/* Type 3: Speckled Noise Matrix with Dashed Rule */}
        {styleType === 3 && (
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <line x1="0" y1="20" x2="152" y2="20" stroke="#DC2626" strokeWidth="2" strokeDasharray="6 3" />
            <line x1="0" y1="30" x2="152" y2="30" stroke="#334155" strokeWidth="1.2" />
          </svg>
        )}

        {/* Type 4: Diagonal Hatching with Twin Offset Red & Charcoal Track */}
        {styleType === 4 && (
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <line x1="0" y1="13" x2="152" y2="13" stroke="#DC2626" strokeWidth="2" />
            <line x1="0" y1="29" x2="152" y2="29" stroke="#1E293B" strokeWidth="1.8" />
          </svg>
        )}

        {/* Type 5: Zigzag Sawtooth Interference with Micro-Perforations */}
        {styleType === 5 && (
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <path d="M 0 21 L 12 13 L 24 29 L 36 13 L 48 29 L 60 13 L 72 29 L 84 13 L 96 29 L 108 13 L 120 29 L 132 13 L 144 29 L 152 21" fill="none" stroke="#DC2626" strokeWidth="2" />
          </svg>
        )}

        {/* Type 6: Concentric Security Rings with Transverse Red Beam */}
        {styleType === 6 && (
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <path d="M 0 8 Q 76 34 152 8" fill="none" stroke="#DC2626" strokeWidth="2.2" />
            <path d="M 0 34 Q 76 8 152 34" fill="none" stroke="#475569" strokeWidth="1.4" strokeDasharray="5 3" />
          </svg>
        )}

        {/* Type 7: Millimeter Graph Paper Grid with Crossing Security X-Vectors */}
        {styleType === 7 && (
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <line x1="0" y1="8" x2="152" y2="34" stroke="#DC2626" strokeWidth="1.8" />
            <line x1="0" y1="34" x2="152" y2="8" stroke="#1D4ED8" strokeWidth="1.4" strokeDasharray="3 3" />
          </svg>
        )}

        {/* 6 Individual Distorted Digits */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', zIndex: 2 }}>
          {(code || '').split('').map((char, idx) => {
            const v = digitVariations[idx] || {
              rotate: 0,
              yOffset: 0,
              fontSize: 22,
              fontFamily: 'serif',
              fontWeight: 800,
              letterSpacing: '1px'
            };
            return (
              <span
                key={idx}
                style={{
                  display: 'inline-block',
                  transform: `rotate(${v.rotate}deg) translateY(${v.yOffset}px)`,
                  fontSize: `${v.fontSize}px`,
                  fontFamily: v.fontFamily,
                  fontWeight: v.fontWeight,
                  letterSpacing: v.letterSpacing,
                  color: '#000000',
                  textShadow: '0.5px 0.5px 1px rgba(0,0,0,0.3)',
                  lineHeight: 1
                }}
              >
                {char}
              </span>
            );
          })}
        </div>
      </div>

      {/* Right Controls: Audio + Refresh */}
      <div style={{ display: 'flex', flexDirection: 'column', border: '1px solid #64748B', borderLeft: 'none' }}>
        <button
          type="button"
          onClick={handleAudio}
          title="Listen to Captcha"
          style={{
            background: '#F1F5F9',
            border: 'none',
            borderBottom: '1px solid #64748B',
            padding: '4px 8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flex: 1
          }}
        >
          <Volume2 size={13} color="#334155" />
        </button>
        <button
          type="button"
          onClick={handleRefreshClick}
          title="Get a different Captcha"
          style={{
            background: '#F1F5F9',
            border: 'none',
            padding: '4px 8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flex: 1
          }}
        >
          <RotateCw size={13} color="#334155" />
        </button>
      </div>

    </div>
  );
}
