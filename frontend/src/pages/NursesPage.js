import React, { useEffect, useState, useCallback } from 'react';
import { nursesAPI, departmentsAPI } from '../api';
import { Modal, FormField, Input, Select, Badge, EmptyState, Loader, useForm } from '../components/ui/Common';
import toast from 'react-hot-toast';

const EMPTY = { name: '', gender: 'Female', age: '', phone: '', department_id: '', shift: 'Morning', status: 'active' };

export default function NursesPage() {
  const [nurses, setNurses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setField, resetForm, setForm] = useForm(EMPTY);

  const load = useCallback(async () => {
    setLoading(true);
    const [nr, dep] = await Promise.all([nursesAPI.list(), departmentsAPI.list()]);
    setNurses(nr.data); setDepartments(dep.data); setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { resetForm(); setEditId(null); setModal(true); };
  const openEdit = (n) => { setForm({ ...n, department_id: n.department_id }); setEditId(n.id); setModal(true); };

  const submit = async () => {
    try {
      const payload = { ...form, age: Number(form.age), department_id: Number(form.department_id) };
      if (editId) { await nursesAPI.update(editId, payload); toast.success('Nurse updated'); }
      else { await nursesAPI.create(payload); toast.success('Nurse added'); }
      setModal(false); load();
    } catch { toast.error('Failed to save'); }
  };

  const SHIFT_COLORS = { Morning: '#f59e0b', Evening: '#8b5cf6', Night: '#00d4ff' };

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Nursing Staff</h2>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>{nurses.length} nurses assigned</div>
        </div>
        <div style={{ flex: 1 }} />
        <button className="btn-primary" onClick={openCreate} style={{ padding: '9px 20px', borderRadius: '10px' }}>+ Add Nurse</button>
      </div>

      {loading ? <Loader /> : nurses.length === 0 ? <EmptyState icon="♡" text="No nurses assigned" /> : (
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {['ID', 'Name', 'Gender', 'Age', 'Department', 'Shift', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '1px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {nurses.map((n) => (
                <tr key={n.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '13px 16px', fontSize: '11px', color: 'rgba(139,92,246,0.6)', fontFamily: 'Space Mono, monospace' }}>#{n.id}</td>
                  <td style={{ padding: '13px 16px', fontWeight: 600, fontSize: '13px' }}>{n.name}</td>
                  <td style={{ padding: '13px 16px', fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{n.gender}</td>
                  <td style={{ padding: '13px 16px', fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{n.age} yrs</td>
                  <td style={{ padding: '13px 16px', fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>{n.department?.name || '—'}</td>
                  <td style={{ padding: '13px 16px' }}>
                    <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '10px', fontWeight: 700, background: `${SHIFT_COLORS[n.shift]}22`, color: SHIFT_COLORS[n.shift] }}>{n.shift}</span>
                  </td>
                  <td style={{ padding: '13px 16px' }}><Badge type={n.status} label={n.status} /></td>
                  <td style={{ padding: '13px 16px' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => openEdit(n)} style={{ padding: '5px 10px', borderRadius: '7px', background: 'rgba(139,92,246,0.1)', border: 'none', color: '#8b5cf6', fontSize: '11px', cursor: 'pointer' }}>Edit</button>
                      <button onClick={async () => { if (!window.confirm('Remove nurse?')) return; await nursesAPI.delete(n.id); toast.success('Removed'); load(); }}
                        style={{ padding: '5px 10px', borderRadius: '7px', background: 'rgba(239,68,68,0.1)', border: 'none', color: '#ef4444', fontSize: '11px', cursor: 'pointer' }}>Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editId ? 'Edit Nurse' : 'Add Nurse'}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
          <FormField label="Full Name" required><Input value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="Full name" /></FormField>
          <FormField label="Gender"><Select value={form.gender} onChange={(e) => setField('gender', e.target.value)}><option>Female</option><option>Male</option><option>Other</option></Select></FormField>
          <FormField label="Age"><Input type="number" value={form.age} onChange={(e) => setField('age', e.target.value)} /></FormField>
          <FormField label="Phone"><Input value={form.phone} onChange={(e) => setField('phone', e.target.value)} /></FormField>
          <FormField label="Department">
            <Select value={form.department_id} onChange={(e) => setField('department_id', e.target.value)}>
              <option value="">Select</option>
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Shift"><Select value={form.shift} onChange={(e) => setField('shift', e.target.value)}><option>Morning</option><option>Evening</option><option>Night</option></Select></FormField>
        </div>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
          <button className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
          <button className="btn-primary" onClick={submit}>{editId ? 'Update' : 'Add Nurse'}</button>
        </div>
      </Modal>
    </div>
  );
}
