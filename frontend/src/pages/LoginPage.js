import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setAuth } from '../store';
import { authAPI } from '../api';
import toast from 'react-hot-toast';

const DEMO_ACCOUNTS = [
  { username: 'admin', password: 'admin123', role: 'Admin' },
  { username: 'drArjun', password: 'doctor123', role: 'Doctor' },
  { username: 'patient1', password: 'patient123', role: 'Patient' },
];

export default function LoginPage() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.login({ username, password });
      dispatch(setAuth({
        token: data.access_token,
        user: { name: data.name, role: data.role, id: data.user_id, ref_id: data.ref_id },
      }));
      toast.success(`Welcome back, ${data.name}`);
      navigate('/dashboard');
    } catch (err) {
      toast.error('Invalid credentials. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: `
        radial-gradient(ellipse 100% 60% at 30% 30%, rgba(0,212,255,0.08) 0%, transparent 60%),
        radial-gradient(ellipse 80% 50% at 70% 70%, rgba(0,245,195,0.05) 0%, transparent 50%),
        #030712
      `,
      padding: '24px',
    }}>
      {/* Decorative grid */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none',
        backgroundImage: `
          linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px',
      }} />

      <div style={{ width: '440px', maxWidth: '100%', position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{
            width: '56px', height: '56px', margin: '0 auto 16px',
            background: 'linear-gradient(135deg, #00d4ff, #00f5c3)',
            borderRadius: '16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '22px', fontWeight: 900, color: '#000',
            fontFamily: 'Space Mono, monospace',
            boxShadow: '0 0 40px rgba(0,212,255,0.3)',
          }}>N+</div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-0.5px' }}>
            <span style={{ background: 'linear-gradient(135deg,#00d4ff,#00f5c3)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>NityaOS</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', marginTop: '4px', fontFamily: 'Space Mono, monospace', letterSpacing: '2px' }}>HOSPITAL OPERATING SYSTEM</p>
        </div>

        {/* Card */}
        <div className="glass-card" style={{ padding: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Sign in</h2>
            <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', color: '#00d4ff', fontSize: '12px', fontWeight: 600 }}>← Back to Home</button>
          </div>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', marginBottom: '28px' }}>Enter your credentials to access the system</p>

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Username</label>
              <input
                value={username} onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                style={{ width: '100%', padding: '12px 16px', fontSize: '14px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#f1f5f9', outline: 'none', fontFamily: 'Outfit, sans-serif' }}
              />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Password</label>
              <input
                type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                style={{ width: '100%', padding: '12px 16px', fontSize: '14px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#f1f5f9', outline: 'none', fontFamily: 'Outfit, sans-serif' }}
              />
            </div>
            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '13px',
              background: 'linear-gradient(135deg, #00d4ff, #00f5c3)',
              border: 'none', borderRadius: '12px',
              color: '#000', fontWeight: 700, fontSize: '14px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              transition: 'opacity 0.2s, transform 0.2s',
              fontFamily: 'Outfit, sans-serif',
            }}>
              {loading ? 'Signing in…' : 'Sign in to NityaOS'}
            </button>
          </form>

          {/* Demo accounts */}
          <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>Demo Accounts</div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {DEMO_ACCOUNTS.map((a) => (
                <button key={a.username} onClick={() => { setUsername(a.username); setPassword(a.password); }}
                  style={{
                    padding: '6px 12px', borderRadius: '8px', fontSize: '11px',
                    background: username === a.username ? 'rgba(0,212,255,0.12)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${username === a.username ? 'rgba(0,212,255,0.3)' : 'rgba(255,255,255,0.08)'}`,
                    color: username === a.username ? '#00d4ff' : 'rgba(255,255,255,0.4)',
                    cursor: 'pointer', fontFamily: 'Outfit, sans-serif',
                  }}>
                  {a.role}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
