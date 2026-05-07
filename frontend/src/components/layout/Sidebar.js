import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleSidebar, logout } from '../../store';



export default function Sidebar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { sidebarOpen } = useSelector((s) => s.ui);
  const { user } = useSelector((s) => s.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const getNavItems = () => {
    const items = [{ to: '/dashboard', icon: '⬡', label: 'Dashboard' }];
    if (user?.role === 'admin') {
      items.push(
        { to: '/patients', icon: '◈', label: 'Patients' },
        { to: '/doctors', icon: '⚕', label: 'Doctors' },
        { to: '/nurses', icon: '♡', label: 'Nurses' },
        { to: '/departments', icon: '▤', label: 'Departments' },
        { to: '/records', icon: '≡', label: 'Records' },
        { to: '/bills', icon: '◎', label: 'Billing' },
        { to: '/register', icon: '⊕', label: 'Register User' },
        { href: 'http://localhost:8080', icon: '🗄', label: 'Database Admin', external: true, info: 'db | nityaos_user | StrongPassword123!' }
      );
    } else if (user?.role === 'doctor') {
      items.push(
        { to: '/patients', icon: '◈', label: 'Patients' },
        { to: '/records', icon: '≡', label: 'Records' }
      );
    } else if (user?.role === 'patient') {
      if (user.ref_id) {
        items.push({ to: `/patients/${user.ref_id}`, icon: '◈', label: 'My Profile' });
      }
    }
    return items;
  };

  return (
    <aside style={{
      position: 'fixed', left: 0, top: 0, bottom: 0,
      width: sidebarOpen ? '260px' : '72px',
      background: 'rgba(10, 15, 30, 0.95)',
      backdropFilter: 'blur(20px)',
      borderRight: '1px solid rgba(255,255,255,0.06)',
      display: 'flex', flexDirection: 'column',
      transition: 'width 0.3s ease',
      zIndex: 100,
      overflow: 'hidden',
    }}>
      {/* Logo */}
      <div style={{
        padding: sidebarOpen ? '24px 20px' : '24px 16px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', gap: '12px',
        minHeight: '72px',
      }}>
        <div style={{
          width: '36px', height: '36px', flexShrink: 0,
          background: 'linear-gradient(135deg, #00d4ff, #00f5c3)',
          borderRadius: '10px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '16px', fontWeight: 900, color: '#000',
          fontFamily: 'Space Mono, monospace',
        }}>N+</div>
        {sidebarOpen && (
          <div>
            <div style={{ fontWeight: 700, fontSize: '16px', letterSpacing: '-0.3px' }}>NityaOS</div>
            <div style={{ fontSize: '10px', color: 'rgba(0,212,255,0.7)', fontFamily: 'Space Mono, monospace', letterSpacing: '2px' }}>HOSPITAL OS</div>
          </div>
        )}
        <button
          onClick={() => dispatch(toggleSidebar())}
          style={{
            marginLeft: 'auto', background: 'none', border: 'none',
            color: 'rgba(255,255,255,0.3)', fontSize: '16px', cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          {sidebarOpen ? '←' : '→'}
        </button>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto' }}>
        {getNavItems().map(({ to, href, icon, label, external, info }) => {
          const content = (
            <>
              <span style={{ fontSize: '18px', flexShrink: 0, width: '20px', textAlign: 'center' }}>{icon}</span>
              {sidebarOpen && (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '13px', fontWeight: 500, whiteSpace: 'nowrap' }}>{label}</span>
                  {info && <span style={{ fontSize: '9px', color: 'rgba(0,212,255,0.5)', fontFamily: 'Space Mono, monospace' }}>{info}</span>}
                </div>
              )}
            </>
          );

          if (external) {
            return (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" style={{
                display: 'flex', alignItems: 'center',
                gap: '12px', padding: '11px 12px',
                borderRadius: '10px', marginBottom: '2px',
                textDecoration: 'none', transition: 'all 0.2s',
                color: 'rgba(255,255,255,0.5)',
                borderLeft: '2px solid transparent',
              }} onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} 
                 onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                {content}
              </a>
            );
          }

          return (
            <NavLink key={to} to={to} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center',
              gap: '12px', padding: '11px 12px',
              borderRadius: '10px', marginBottom: '2px',
              textDecoration: 'none', transition: 'all 0.2s',
              background: isActive ? 'rgba(0,212,255,0.1)' : 'transparent',
              color: isActive ? '#00d4ff' : 'rgba(255,255,255,0.5)',
              borderLeft: isActive ? '2px solid #00d4ff' : '2px solid transparent',
            })}>
              {content}
            </NavLink>
          );
        })}
      </nav>

      {/* User */}
      <div style={{
        padding: '12px 8px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
      }}>
        {sidebarOpen && user && (
          <div style={{
            padding: '10px 12px', borderRadius: '10px',
            background: 'rgba(255,255,255,0.04)',
            marginBottom: '8px',
          }}>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#f1f5f9' }}>{user.name}</div>
            <div style={{ fontSize: '10px', color: 'rgba(0,212,255,0.7)', textTransform: 'uppercase', letterSpacing: '1px' }}>{user.role}</div>
          </div>
        )}
        <button onClick={handleLogout} style={{
          width: '100%', padding: '9px 12px', borderRadius: '10px',
          background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)',
          color: '#ef4444', fontSize: '12px', fontWeight: 500,
          display: 'flex', alignItems: 'center', gap: '8px',
          justifyContent: sidebarOpen ? 'flex-start' : 'center',
        }}>
          <span>⊗</span>
          {sidebarOpen && 'Sign Out'}
        </button>
      </div>
    </aside>
  );
}
