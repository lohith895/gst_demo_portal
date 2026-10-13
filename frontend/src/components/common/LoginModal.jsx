import React, { useState } from 'react';
import { Lock, User, RefreshCw, ShieldCheck, ArrowRight } from 'lucide-react';
import NumericCaptchaBox, { generateNumericCaptchaCode } from './NumericCaptchaBox';

export default function LoginModal({ isOpen, onClose, onLoginSuccess, taxpayers }) {
  const [username, setUsername] = useState('gncs_admin');
  const [password, setPassword] = useState('password123');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaCode, setCaptchaCode] = useState(() => generateNumericCaptchaCode());

  if (!isOpen) return null;

  const refreshCaptcha = () => {
    setCaptchaCode(generateNumericCaptchaCode());
    setCaptchaInput('');
  };

  const validatePassword = (pass) => {
    if (!pass || !pass.trim()) return 'Password is mandatory';
    if (pass.length < 8) return 'Password must be at least 8 characters long';
    if (!/[A-Z]/.test(pass)) return 'Password must contain at least one block letter (A-Z)';
    if (!/[a-z]/.test(pass)) return 'Password must contain at least one small letter (a-z)';
    if (!/[0-9]/.test(pass)) return 'Password must contain at least one numerical digit (0-9)';
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pass)) return 'Password must contain at least one special character (!@#$%^&*)';
    return null;
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const passErr = validatePassword(password);
    if (passErr) {
      alert(passErr);
      return;
    }
    if (captchaInput.trim() !== captchaCode) {
      alert('Invalid Captcha Code. Please re-enter.');
      refreshCaptcha();
      return;
    }
    const trimmedUser = username.trim().toLowerCase();
    const selected = taxpayers.find(t => 
      (t.username && t.username.toLowerCase() === trimmedUser) ||
      (t.gstin && t.gstin.toLowerCase() === trimmedUser) ||
      (t.pan && t.pan.toLowerCase() === trimmedUser) ||
      (t.legalName && t.legalName.toLowerCase() === trimmedUser) ||
      (t.tradeName && t.tradeName.toLowerCase() === trimmedUser) ||
      (t.email && t.email.toLowerCase() === trimmedUser)
    ) || taxpayers[0];
    onLoginSuccess(selected);
    onClose();
  };

  const handleQuickPersona = (tp) => {
    onLoginSuccess(tp);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '480px' }}>
        <div className="modal-header">
          <h3>Goods and Services Tax Portal Login</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#FFF', fontSize: '1.2rem', cursor: 'pointer' }}>&times;</button>
        </div>
        <div className="modal-body">
          
          {/* Quick Demo Personas */}
          <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '8px', marginBottom: '18px' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1E40AF', marginBottom: '8px' }}>
              ⚡ ONE-CLICK EDUCATIONAL LOGIN:
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {taxpayers.map(tp => (
                <button 
                  key={tp.gstin}
                  onClick={() => handleQuickPersona(tp)}
                  className="btn btn-outline btn-sm"
                  style={{ justifyContent: 'space-between', background: '#FFFFFF', fontSize: '0.8rem', textAlign: 'left' }}
                >
                  <span><strong>{tp.tradeName}</strong> ({tp.taxpayerType})</span>
                  <ArrowRight size={13} color="#2563EB" />
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Username / User ID</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  required 
                  className="form-input" 
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)} 
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input 
                type="password" 
                required 
                className="form-input" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
              />
            </div>

            {/* Captcha - Displays only when username is typed */}
            {username.trim().length > 0 && (
              <div className="form-group" style={{ animation: 'gstFadeInSlide 0.25s ease-out' }}>
                <label className="form-label">Characters Shown Below (Captcha)</label>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input 
                    type="text" 
                    required 
                    placeholder="Enter captcha" 
                    className="form-input" 
                    value={captchaInput} 
                    onChange={(e) => setCaptchaInput(e.target.value)} 
                    maxLength={6}
                    style={{ width: '140px', letterSpacing: '2px', fontWeight: 700 }}
                  />
                  <NumericCaptchaBox 
                    code={captchaCode} 
                    onRefresh={refreshCaptcha} 
                    onAutoFill={(c) => setCaptchaInput(c)} 
                  />
                </div>
              </div>
            )}

            <div style={{ marginTop: '20px' }}>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '10px', fontWeight: 700 }}>
                Login to Taxpayer Account
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}
