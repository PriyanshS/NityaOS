import React, { useState, useEffect } from 'react';
import { authAPI, doctorsAPI, patientsAPI } from '../api';
import toast from 'react-hot-toast';
import { Loader } from '../components/ui/Common';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: '', password: '', name: '', email: '', role: 'patient', ref_id: ''
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);

  useEffect(() => {
    Promise.all([doctorsAPI.list(), patientsAPI.list()]).then(([d, p]) => {
      setDoctors(d.data);
      setPatients(p.data);
      setFetching(false);
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...formData };
      if (payload.ref_id) payload.ref_id = parseInt(payload.ref_id);
      else delete payload.ref_id;

      await authAPI.register(payload);
      toast.success('User account created successfully');
      setFormData({ username: '', password: '', name: '', email: '', role: 'patient', ref_id: '' });
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed');
    }
    setLoading(false);
  };

  if (fetching) return <Loader />;

  return (
    <div className="animate-in" style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      <div className="glass-card" style={{ padding: '32px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>Create Login Account</h2>
        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '24px' }}>Register a new user account for system access.</p>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '8px' }}>Role</label>
            <select
              value={formData.role} 
              onChange={(e) => setFormData({ ...formData, role: e.target.value, ref_id: '' })}
              style={{ width: '100%', padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', outline: 'none' }}
            >
              <option value="patient" style={{ color: '#000' }}>Patient</option>
              <option value="doctor" style={{ color: '#000' }}>Doctor</option>
              <option value="admin" style={{ color: '#000' }}>Admin</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '8px' }}>Name</label>
              <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Full Name" style={{ width: '100%', padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', outline: 'none' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '8px' }}>Email</label>
              <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="Email (optional)" style={{ width: '100%', padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', outline: 'none' }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '8px' }}>Username</label>
              <input required value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} placeholder="Username" style={{ width: '100%', padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', outline: 'none' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '8px' }}>Password</label>
              <input type="password" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} placeholder="Password" style={{ width: '100%', padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', outline: 'none' }} />
            </div>
          </div>

          {formData.role === 'doctor' && (
            <div>
              <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '8px' }}>Link to Doctor Profile</label>
              <select required value={formData.ref_id} onChange={e => setFormData({...formData, ref_id: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', outline: 'none' }}>
                <option value="" style={{ color: '#000' }}>Select a doctor...</option>
                {doctors.map(d => <option key={d.id} value={d.id} style={{ color: '#000' }}>{d.name} ({d.specialist})</option>)}
              </select>
            </div>
          )}

          {formData.role === 'patient' && (
            <div>
              <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '8px' }}>Link to Patient Profile</label>
              <select required value={formData.ref_id} onChange={e => setFormData({...formData, ref_id: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', outline: 'none' }}>
                <option value="" style={{ color: '#000' }}>Select a patient...</option>
                {patients.map(p => <option key={p.id} value={p.id} style={{ color: '#000' }}>{p.name} (ID: {p.id})</option>)}
              </select>
            </div>
          )}

          <button type="submit" disabled={loading} style={{
            marginTop: '16px', padding: '14px', borderRadius: '8px', border: 'none',
            background: 'linear-gradient(135deg, #00d4ff, #00f5c3)', color: '#000', fontWeight: 600,
            cursor: loading ? 'wait' : 'pointer', opacity: loading ? 0.7 : 1
          }}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
