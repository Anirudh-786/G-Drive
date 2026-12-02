import React, { useState } from 'react';
import { api } from '../services/api';
import { LogIn, UserPlus, AlertCircle } from 'lucide-react';

export default function AuthModal({ onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let res;
      if (isRegister) {
        if (!name.trim()) throw new Error('Please enter your full name');
        res = await api.register(name, email, password);
      } else {
        res = await api.login(email, password);
      }

      if (res && res.id) {
        localStorage.setItem('gdrive_user', JSON.stringify(res));
        onLoginSuccess(res);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      const msg = err.message || 'Authentication failed. Check your email & password.';
      setError(msg);
      // Auto switch to login view if user is already registered
      if (isRegister && (msg.includes('already registered') || msg.includes('Conflict'))) {
        setTimeout(() => {
          setIsRegister(false);
        }, 1500);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" style={{ background: 'rgba(0,0,0,0.65)' }}>
      <div
        className="modal-content"
        style={{
          maxWidth: '420px',
          padding: '36px 32px',
          alignItems: 'center',
          textAlign: 'center'
        }}
      >
        <img
          src="https://ssl.gstatic.com/images/branding/product/2x/drive_2020q4_96dp.png"
          alt="Google Drive"
          style={{ width: '64px', height: '64px', marginBottom: '8px' }}
        />

        <h2 style={{ fontSize: '22px', fontWeight: 500, color: 'var(--text-primary)' }}>
          {isRegister ? 'Create your Google Drive Account' : 'Sign in to Google Drive'}
        </h2>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          {isRegister ? 'Use microservice cloud storage on local laptop' : 'to continue to My Drive'}
        </p>

        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(217, 48, 37, 0.1)',
              color: 'var(--accent-red)',
              padding: '10px 14px',
              borderRadius: '8px',
              fontSize: '13px',
              width: '100%',
              marginTop: '12px',
              textAlign: 'left'
            }}
          >
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '20px' }}>
          {isRegister && (
            <input
              type="text"
              placeholder="Full Name"
              className="modal-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Email address"
            className="modal-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />

          <input
            type="password"
            placeholder="Password"
            className="modal-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              fontSize: '15px',
              borderRadius: '24px',
              marginTop: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            {isRegister ? <UserPlus size={18} /> : <LogIn size={18} />}
            <span>{loading ? 'Processing...' : isRegister ? 'Create Account' : 'Sign In'}</span>
          </button>
        </form>

        <div style={{ marginTop: '24px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          {isRegister ? (
            <span>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => { setIsRegister(false); setError(''); }}
                style={{ color: 'var(--accent-blue)', fontWeight: 500, textDecoration: 'underline' }}
              >
                Sign in instead
              </button>
            </span>
          ) : (
            <span>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => { setIsRegister(true); setError(''); }}
                style={{ color: 'var(--accent-blue)', fontWeight: 500, textDecoration: 'underline' }}
              >
                Create one now
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
