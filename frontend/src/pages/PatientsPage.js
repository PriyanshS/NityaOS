import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientsAPI, departmentsAPI } from '../api';
import { Modal, FormField, Input, Select, Badge, EmptyState, Loader, useForm } from '../components/ui/Common';
import toast from 'react-hot-toast';

const EMPTY = { name: '', gender: 'Male', age: '', phone: '', email: '', address: '', blood_group: 'A+' };

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setField, resetForm, setForm] = useForm(EMPTY);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await patientsAPI.list({ search: search || undefined });
      setPatients(data);
    } catch {}
    setLoading(false);
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { resetForm(); setEditId(null); setModal(true); };
  const openEdit = (p, e) => { e.stopPropagation(); setForm({ ...p }); setEditId(p.id); setModal(true); };

  const submit = async () => {
    try {
      if (editId) {
        await patientsAPI.update(editId, form);
        toast.success('Patient updated');
      } else {
        await patientsAPI.create(form);
        toast.success('Patient registered');
      }
      setModal(false); load();
    } catch { toast.error('Failed to save patient'); }
  };

  const del = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this patient?')) return;
    await patientsAPI.delete(id);
    toast.success('Patient deleted');
    load();
  };

  return (
    <div className="animate-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Patients</h2>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>{patients.length} records total</div>
        </div>
        <div style={{ flex: 1 }} />
        <input
          placeholder="Search patients…"
          value={search} onChange={(e) => setSearch(e.target.value)}
          style={{ padding: '9px 16px', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#f1f5f9', fontSize: '13px', width: '240px', outline: 'none', fontFamily: 'Outfit, sans-serif' }}
        />
        <button className="btn-primary" onClick={openCreate} style={{ padding: '9px 20px', borderRadius: '10px' }}>+ Register Patient</button>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {['ID', 'Name', 'Gender', 'Age', 'Blood', 'Phone', 'Email', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '1px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8}><Loader /></td></tr>
              ) : patients.length === 0 ? (
                <tr><td colSpan={8}><EmptyState icon="◈" text="No patients found" /></td></tr>
              ) : patients.map((p) => (
                <tr key={p.id}
                  onClick={() => navigate(`/patients/${p.id}`)}
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', cursor: 'pointer', transition: 'background 0.15s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '14px 16px', fontSize: '11px', color: 'rgba(0,212,255,0.6)', fontFamily: 'Space Mono, monospace' }}>#{p.id}</td>
                  <td style={{ padding: '14px 16px', fontWeight: 600, fontSize: '13px' }}>{p.name}</td>
                  <td style={{ padding: '14px 16px', fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{p.gender}</td>
                  <td style={{ padding: '14px 16px', fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{p.age} yrs</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', borderRadius: '6px', padding: '2px 8px', fontSize: '11px', fontWeight: 700 }}>{p.blood_group}</span>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontFamily: 'Space Mono, monospace' }}>{p.phone}</td>
                  <td style={{ padding: '14px 16px', fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>{p.email || '—'}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={(e) => openEdit(p, e)} style={{ padding: '5px 10px', borderRadius: '7px', background: 'rgba(0,212,255,0.1)', border: 'none', color: '#00d4ff', fontSize: '11px', cursor: 'pointer' }}>Edit</button>
                      <button onClick={(e) => del(p.id, e)} style={{ padding: '5px 10px', borderRadius: '7px', background: 'rgba(239,68,68,0.1)', border: 'none', color: '#ef4444', fontSize: '11px', cursor: 'pointer' }}>Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <Modal isOpen={modal} onClose={() => setModal(false)} title={editId ? 'Edit Patient' : 'Register New Patient'}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
          <FormField label="Full Name" required><Input value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="Patient's full name" /></FormField>
          <FormField label="Gender"><Select value={form.gender} onChange={(e) => setField('gender', e.target.value)}><option>Male</option><option>Female</option><option>Other</option></Select></FormField>
          <FormField label="Age" required><Input type="number" value={form.age} onChange={(e) => setField('age', e.target.value)} placeholder="Age in years" /></FormField>
          <FormField label="Blood Group"><Select value={form.blood_group} onChange={(e) => setField('blood_group', e.target.value)}>{['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(g => <option key={g}>{g}</option>)}</Select></FormField>
          <FormField label="Phone" required><Input value={form.phone} onChange={(e) => setField('phone', e.target.value)} placeholder="10-digit mobile" /></FormField>
          <FormField label="Email"><Input value={form.email} onChange={(e) => setField('email', e.target.value)} placeholder="Email address" /></FormField>
        </div>
        <FormField label="Address"><Input value={form.address} onChange={(e) => setField('address', e.target.value)} placeholder="Full address" /></FormField>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
          <button className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
          <button className="btn-primary" onClick={submit}>{editId ? 'Update Patient' : 'Register Patient'}</button>
        </div>
      </Modal>
    </div>
  );
}
