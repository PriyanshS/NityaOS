import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardAPI } from '../../api';

export default function GlobalSearch({ onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ patients: [], doctors: [] });
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    if (!query.trim() || query.length < 2) { setResults({ patients: [], doctors: [] }); return; }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await dashboardAPI.search(query);
        setResults(data);
      } catch {}
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const go = (type, id) => {
    onClose();
    navigate(type === 'patient' ? `/patients/${id}` : `/doctors`);
  };

  const allResults = [...results.patients, ...results.doctors];

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(3,7,18,0.85)',
      backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
      paddingTop: '15vh',
    }} onClick={onClose}>
      <div
        style={{
          width: '580px', background: 'rgba(10,15,30,0.98)',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: '20px', overflow: 'hidden',
          boxShadow: '0 40px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,212,255,0.1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', padding: '16px 20px', gap: '12px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <span style={{ fontSize: '18px', color: 'rgba(255,255,255,0.3)' }}>⌕</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search patients, doctors, IDs..."
            style={{
              flex: 1, background: 'none', border: 'none',
              color: '#f1f5f9', fontSize: '16px', outline: 'none',
              fontFamily: 'Outfit, sans-serif',
            }}
          />
          {loading && <div style={{ fontSize: '12px', color: 'rgba(0,212,255,0.5)' }}>…</div>}
          <kbd onClick={onClose} style={{
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '5px', padding: '2px 8px', fontSize: '11px',
            fontFamily: 'Space Mono, monospace', color: 'rgba(255,255,255,0.3)', cursor: 'pointer',
          }}>ESC</kbd>
        </div>

        <div style={{ maxHeight: '380px', overflowY: 'auto' }}>
          {allResults.length === 0 && query.length > 1 && !loading && (
            <div style={{ padding: '32px', textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '13px' }}>
              No results found for "{query}"
            </div>
          )}
          {allResults.length === 0 && query.length <= 1 && (
            <div style={{ padding: '24px 20px' }}>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.2)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>Quick Actions</div>
              {[
                { label: 'View All Patients', icon: '◈', path: '/patients' },
                { label: 'View Doctors', icon: '⚕', path: '/doctors' },
                { label: 'Medical Records', icon: '≡', path: '/records' },
                { label: 'Billing Overview', icon: '◎', path: '/bills' },
              ].map((q) => (
                <button key={q.path} onClick={() => { navigate(q.path); onClose(); }} style={{
                  width: '100%', padding: '10px 12px', borderRadius: '10px',
                  background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.5)',
                  display: 'flex', alignItems: 'center', gap: '12px',
                  fontSize: '13px', cursor: 'pointer', textAlign: 'left',
                  transition: 'background 0.15s',
                }}
                  onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.05)'}
                  onMouseLeave={(e) => e.target.style.background = 'transparent'}
                >
                  <span>{q.icon}</span>{q.label}
                </button>
              ))}
            </div>
          )}

          {results.patients.length > 0 && (
            <div style={{ padding: '12px 8px 4px' }}>
              <div style={{ fontSize: '10px', color: 'rgba(0,212,255,0.5)', textTransform: 'uppercase', letterSpacing: '1.5px', padding: '0 12px', marginBottom: '4px' }}>Patients</div>
              {results.patients.map((r) => (
                <button key={r.id} onClick={() => go('patient', r.id)} style={{
                  width: '100%', padding: '10px 12px', borderRadius: '10px', margin: '1px 0',
                  background: 'transparent', border: 'none', color: '#f1f5f9',
                  display: 'flex', alignItems: 'center', gap: '12px',
                  fontSize: '14px', cursor: 'pointer', textAlign: 'left',
                }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0,212,255,0.07)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(0,212,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>◈</div>
                  <div>
                    <div style={{ fontWeight: 500 }}>{r.name}</div>
                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>{r.subtitle} · Patient #{r.id}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {results.doctors.length > 0 && (
            <div style={{ padding: '4px 8px 12px' }}>
              <div style={{ fontSize: '10px', color: 'rgba(0,245,195,0.5)', textTransform: 'uppercase', letterSpacing: '1.5px', padding: '0 12px', marginBottom: '4px' }}>Doctors</div>
              {results.doctors.map((r) => (
                <button key={r.id} onClick={() => go('doctor', r.id)} style={{
                  width: '100%', padding: '10px 12px', borderRadius: '10px', margin: '1px 0',
                  background: 'transparent', border: 'none', color: '#f1f5f9',
                  display: 'flex', alignItems: 'center', gap: '12px',
                  fontSize: '14px', cursor: 'pointer', textAlign: 'left',
                }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0,245,195,0.07)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(0,245,195,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>⚕</div>
                  <div>
                    <div style={{ fontWeight: 500 }}>{r.name}</div>
                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>{r.subtitle}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
