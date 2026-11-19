import React from 'react';
import { AlertTriangle, Clock, LogOut, ArrowRight, ShieldAlert } from 'lucide-react';

export default function SessionTimeoutModal({
  isOpen,
  remainingSeconds,
  onContinue,
  onLogout
}) {
  if (!isOpen) return null;

  const minutes = Math.floor(Math.max(0, remainingSeconds) / 60);
  const seconds = Math.max(0, remainingSeconds) % 60;
  const pad = (n) => String(n).padStart(2, '0');
  const formattedTime = `${pad(minutes)}:${pad(seconds)}`;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(3px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999999,
      fontFamily: 'Helvetica, Arial, sans-serif',
      padding: '16px'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '460px',
        background: '#FFFFFF',
        borderRadius: '5px',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.35)',
        border: '1px solid #CBD5E1',
        overflow: 'hidden',
        animation: 'fadeIn 0.2s ease-out'
      }}>
        {/* Header matching GST warning modal */}
        <div style={{
          background: '#FFFBEB',
          borderBottom: '1px solid #FDE68A',
          padding: '14px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <div style={{
            background: '#FEF3C7',
            padding: '6px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <AlertTriangle size={20} color="#D97706" />
          </div>
          <div>
            <h3 style={{
              margin: 0,
              fontSize: '15.5px',
              fontWeight: 700,
              color: '#92400E'
            }}>
              Session Inactivity Alert
            </h3>
            <span style={{ fontSize: '11.5px', color: '#B45309' }}>
              GST Portal Security Service
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div style={{ padding: '20px 24px' }}>
          <p style={{
            fontSize: '13.5px',
            color: '#1E293B',
            lineHeight: '1.55',
            margin: '0 0 14px 0'
          }}>
            You have been inactive. For your security, your session will automatically terminate unless extended.
          </p>

          {/* Countdown Display Card */}
          <div style={{
            background: '#FEF2F2',
            border: '1px solid #FECACA',
            borderRadius: '4px',
            padding: '14px 18px',
            textAlign: 'center',
            marginBottom: '16px'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              fontSize: '12.5px',
              color: '#991B1B',
              fontWeight: 600,
              marginBottom: '6px'
            }}>
              <Clock size={16} color="#DC2626" />
              <span>Time Remaining to Continue or Logout</span>
            </div>

            <div style={{
              fontSize: '32px',
              fontWeight: 800,
              color: '#DC2626',
              letterSpacing: '2px',
              fontFamily: 'monospace, "Courier New", Courier'
            }}>
              {formattedTime}
            </div>

            <div style={{
              fontSize: '11px',
              color: '#7F1D1D',
              marginTop: '4px'
            }}>
              {minutes} minute{minutes !== 1 ? 's' : ''} {seconds} second{seconds !== 1 ? 's' : ''} remaining
            </div>
          </div>

          <p style={{
            fontSize: '12px',
            color: '#64748B',
            lineHeight: '1.5',
            margin: 0
          }}>
            Click <strong>CONTINUE</strong> to keep your session active, or click <strong>LOGOUT</strong> to safely end your session now. If no action is taken, your session will automatically expire.
          </p>
        </div>

        {/* Footer Actions */}
        <div style={{
          background: '#F8FAFC',
          borderTop: '1px solid #E2E8F0',
          padding: '12px 20px',
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: '10px'
        }}>
          <button
            type="button"
            onClick={onLogout}
            style={{
              background: '#FFFFFF',
              color: '#DC2626',
              border: '1px solid #E2E8F0',
              borderRadius: '3px',
              padding: '7px 18px',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'background 0.15s ease'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#FEE2E2'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#FFFFFF'; }}
          >
            <LogOut size={14} color="#DC2626" />
            <span>LOGOUT</span>
          </button>

          <button
            type="button"
            onClick={onContinue}
            style={{
              background: '#2C4E86',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '3px',
              padding: '7px 24px',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(44, 78, 134, 0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>CONTINUE</span>
            <ArrowRight size={14} color="#FFFFFF" />
          </button>
        </div>
      </div>
    </div>
  );
}
