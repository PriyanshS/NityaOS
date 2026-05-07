import React, { useState } from 'react';

export function StatCard({ label, value, sub, icon, color = '#00d4ff', trend }) {
  return (
    <div className="glass-card animate-in" style={{ padding: '20px 24px', position: 'relative', overflow: 'hidden' }}>
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
        background: `linear-gradient(90deg, ${color}, transparent)`,
      }} />
      <div style={{
        position: 'absolute', right: 16, top: 16, fontSize: '28px',
        opacity: 0.1, filter: 'blur(0.5px)',
      }}>{icon}</div>
      <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '8px' }}>{label}</div>
      <div style={{ fontSize: '32px', fontWeight: 800, color, letterSpacing: '-1px', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginTop: '6px' }}>{sub}</div>}
      {trend && (
        <div style={{ fontSize: '11px', color: trend > 0 ? '#10b981' : '#ef4444', marginTop: '6px' }}>
          {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% vs last month
        </div>
      )}
    </div>
  );
}

export function Modal({ isOpen, onClose, title, children, width = '520px' }) {
  if (!isOpen) return null;
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 500,
      background: 'rgba(3,7,18,0.8)',
      backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px',
    }} onClick={onClose}>
      <div style={{
        width, maxWidth: '100%', maxHeight: '90vh',
        background: 'rgba(10,15,30,0.98)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '20px', overflow: 'hidden',
        boxShadow: '0 40px 80px rgba(0,0,0,0.6)',
        display: 'flex', flexDirection: 'column',
      }} onClick={(e) => e.stopPropagation()}>
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexShrink: 0,
        }}>
          <h2 style={{ fontSize: '16px', fontWeight: 700 }}>{title}</h2>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.06)', border: 'none',
            width: '28px', height: '28px', borderRadius: '8px',
            color: 'rgba(255,255,255,0.5)', fontSize: '14px', cursor: 'pointer',
          }}>✕</button>
        </div>
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>{children}</div>
      </div>
    </div>
  );
}

export function FormField({ label, children, required }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
        {label}{required && <span style={{ color: '#ef4444', marginLeft: '2px' }}>*</span>}
      </label>
      {children}
    </div>
  );
}

export function Input({ style, ...props }) {
  return (
    <input style={{
      width: '100%', padding: '10px 14px', fontSize: '13px',
      background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '10px', color: '#f1f5f9',
      ...style,
    }} {...props} />
  );
}

export function Select({ style, children, ...props }) {
  return (
    <select style={{
      width: '100%', padding: '10px 14px', fontSize: '13px',
      background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '10px', color: '#f1f5f9',
      ...style,
    }} {...props}>{children}</select>
  );
}

export function Textarea({ style, ...props }) {
  return (
    <textarea style={{
      width: '100%', padding: '10px 14px', fontSize: '13px',
      background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '10px', color: '#f1f5f9', minHeight: '80px', resize: 'vertical',
      fontFamily: 'Outfit, sans-serif',
      ...style,
    }} {...props} />
  );
}

export function Badge({ type, label }) {
  const map = {
    OPD: { bg: 'rgba(0,212,255,0.12)', color: '#00d4ff' },
    IPD: { bg: 'rgba(139,92,246,0.12)', color: '#8b5cf6' },
    Pathology: { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b' },
    Scans: { bg: 'rgba(0,245,195,0.12)', color: '#00f5c3' },
    active: { bg: 'rgba(16,185,129,0.12)', color: '#10b981' },
    completed: { bg: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.3)' },
    pending: { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b' },
    paid: { bg: 'rgba(16,185,129,0.12)', color: '#10b981' },
    partial: { bg: 'rgba(0,212,255,0.12)', color: '#00d4ff' },
  };
  const style = map[type] || map[label?.toLowerCase()] || { bg: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.4)' };
  return (
    <span style={{
      display: 'inline-block', padding: '3px 10px', borderRadius: '20px',
      fontSize: '10px', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase',
      background: style.bg, color: style.color,
    }}>{label || type}</span>
  );
}

export function EmptyState({ icon, text }) {
  return (
    <div style={{ padding: '60px', textAlign: 'center', color: 'rgba(255,255,255,0.2)' }}>
      <div style={{ fontSize: '40px', marginBottom: '12px', opacity: 0.3 }}>{icon}</div>
      <div style={{ fontSize: '14px' }}>{text}</div>
    </div>
  );
}

export function Loader() {
  return (
    <div style={{ padding: '60px', textAlign: 'center', color: 'rgba(0,212,255,0.4)', fontSize: '13px' }}>
      Loading…
    </div>
  );
}

export function useForm(initial) {
  const [values, setValues] = useState(initial);
  const set = (field, val) => setValues((v) => ({ ...v, [field]: val }));
  const reset = () => setValues(initial);
  return [values, set, reset, setValues];
}
