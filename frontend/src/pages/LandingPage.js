import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';

const FeatureCard = ({ icon, title, desc, delay }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    viewport={{ once: true }}
    className="glass-card" 
    style={{ padding: '24px', flex: '1', minWidth: '280px', border: '1px solid rgba(255,255,255,0.05)' }}
  >
    <div style={{ fontSize: '32px', marginBottom: '16px' }}>{icon}</div>
    <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '10px', color: '#fff' }}>{title}</h3>
    <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', lineHeight: '1.6' }}>{desc}</p>
  </motion.div>
);

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((s) => s.auth);

  if (isAuthenticated) {
    // Optional: Redirect to dashboard if already logged in
    // setTimeout(() => navigate('/dashboard'), 0);
  }

  return (
    <div style={{ minHeight: '100vh', background: '#030712', overflowX: 'hidden' }}>
      {/* Navbar */}
      <nav style={{ 
        height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 5%', position: 'fixed', top: 0, width: '100%', zIndex: 100,
        background: 'rgba(3, 7, 18, 0.8)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255,255,255,0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            width: '36px', height: '36px', background: 'linear-gradient(135deg, #00d4ff, #00f5c3)', 
            borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '18px', fontWeight: 900, color: '#000'
          }}>N+</div>
          <span style={{ fontSize: '20px', fontWeight: 800, background: 'linear-gradient(135deg,#00d4ff,#00f5c3)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>NityaOS</span>
        </div>
        <button onClick={() => navigate('/login')} className="btn-primary" style={{ padding: '10px 24px', borderRadius: '12px' }}>
          {isAuthenticated ? 'Enter Dashboard' : 'Sign In'}
        </button>
      </nav>

      {/* Hero Section */}
      <section style={{ 
        padding: '180px 10% 100px', textAlign: 'center', position: 'relative'
      }}>
        <div style={{
          position: 'absolute', top: '100px', left: '50%', transform: 'translateX(-50%)',
          width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(0,212,255,0.15) 0%, transparent 70%)',
          filter: 'blur(60px)', pointerEvents: 'none', zIndex: 0
        }} />

        <motion.div
           initial={{ opacity: 0, y: 30 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.8 }}
           style={{ position: 'relative', zIndex: 1 }}
        >
          <span style={{ 
            display: 'inline-block', padding: '6px 16px', borderRadius: '20px', 
            background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)',
            color: '#00d4ff', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px',
            marginBottom: '24px'
          }}>Empowering Healthcare</span>
          
          <h1 style={{ 
            fontSize: 'clamp(40px, 8vw, 84px)', fontWeight: 900, lineHeight: 0.9, letterSpacing: '-2px',
            color: '#fff', marginBottom: '32px'
          }}>
            The Operating System<br />
            <span style={{ background: 'linear-gradient(135deg,#00d4ff,#00f5c3)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              for Modern Hospitals.
            </span>
          </h1>

          <p style={{ 
            fontSize: '20px', color: 'rgba(255,255,255,0.5)', maxWidth: '700px', margin: '0 auto 48px',
            lineHeight: '1.6'
          }}>
            A unified clinical ecosystem designed for seamless data flow, 
            intelligent diagnostics, and predictive hospital management.
          </p>

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <button onClick={() => navigate('/login')} className="btn-primary" style={{ padding: '16px 40px', fontSize: '16px', borderRadius: '14px' }}>
              Get Started Now
            </button>
            <button className="btn-ghost" style={{ padding: '16px 40px', fontSize: '16px', borderRadius: '14px' }}>
              Watch Demo
            </button>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '100px 5%' }}>
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <h2 style={{ fontSize: '36px', fontWeight: 800, color: '#fff', marginBottom: '16px' }}>Built for Scale, Designed for Care</h2>
          <p style={{ color: 'rgba(255,255,255,0.3)', maxWidth: '600px', margin: '0 auto' }}>NityaOS replaces legacy silos with a real-time interconnected platform.</p>
        </div>

        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', maxWidth: '1200px', margin: '0 auto' }}>
          <FeatureCard 
            icon="🏥" title="Patient 360" 
            desc="Complete clinical history, real-time vitals, and treatment timelines in a single glass pane."
            delay={0.1}
          />
          <FeatureCard 
            icon="⚡" title="Smart Billing" 
            desc="Automated ledger reconciliation with direct medical link-up for 0% financial leakage."
            delay={0.2}
          />
          <FeatureCard 
            icon="📊" title="Heatmap Insights" 
            desc="Real-time bed occupancy and resource utilization dashboards with predictive forecasting."
            delay={0.3}
          />
        </div>
      </section>

      {/* Footer */}
      <footer style={{ 
        padding: '100px 5% 50px', borderTop: '1px solid rgba(255,255,255,0.05)', textAlign: 'center'
      }}>
        <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '14px' }}>
          © 2026 NityaOS Technologies. All rights reserved. Built for Nitya Hospital Group.
        </p>
      </footer>
    </div>
  );
}
