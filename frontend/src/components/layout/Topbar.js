import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setSearchOpen } from '../../store';
import { useLocation } from 'react-router-dom';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/patients': 'Patients',
  '/doctors': 'Doctors',
  '/nurses': 'Nurses',
  '/departments': 'Departments',
  '/records': 'Medical Records',
  '/bills': 'Billing',
};

export default function Topbar() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] || 'NityaOS';
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <header style={{
      height: '64px', flexShrink: 0,
      background: 'rgba(10,15,30,0.8)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      display: 'flex', alignItems: 'center', padding: '0 24px', gap: '16px',
    }}>
      <div>
        <h1 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.3px' }}>{title}</h1>
        <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', fontFamily: 'Space Mono, monospace' }}>{dateStr} · {timeStr}</div>
      </div>

      <div style={{ flex: 1 }} />

      {/* Search trigger */}
      <button
        onClick={() => dispatch(setSearchOpen(true))}
        style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '8px 16px', borderRadius: '10px',
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
          color: 'rgba(255,255,255,0.35)', fontSize: '13px', cursor: 'pointer',
          minWidth: '240px', textAlign: 'left',
        }}
      >
        <span style={{ fontSize: '14px' }}>⌕</span>
        <span style={{ flex: 1 }}>Search patients, doctors...</span>
        <kbd style={{
          background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '5px', padding: '2px 6px', fontSize: '10px',
          fontFamily: 'Space Mono, monospace', color: 'rgba(255,255,255,0.3)',
        }}>⌘K</kbd>
      </button>

      {/* Live badge */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: '6px 12px', borderRadius: '8px',
        background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)',
        fontSize: '11px', color: '#10b981',
      }}>
        <span style={{
          width: '6px', height: '6px', borderRadius: '50%', background: '#10b981',
          animation: 'pulse-glow 2s infinite',
          display: 'inline-block',
        }}></span>
        LIVE
      </div>
    </header>
  );
}
