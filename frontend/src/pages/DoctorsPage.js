import React, { useEffect, useState, useCallback } from 'react';
import { doctorsAPI, departmentsAPI } from '../api';
import { Modal, FormField, Input, Select, Badge, EmptyState, Loader, useForm } from '../components/ui/Common';
import toast from 'react-hot-toast';

const EMPTY = { name: '', gender: 'Male', age: '', phone: '', email: '', specialist: '', experience: '', department_id: '', status: 'active' };

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setField, resetForm, setForm] = useForm(EMPTY);

  const load = useCallback(async () => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (filterDept) params.department_id = filterDept;
    try {
      const [dr, dep] = await Promise.all([doctorsAPI.list(params), departmentsAPI.list()]);
      setDoctors(dr.data);
      setDepartments(dep.data);
    } catch {}
    setLoading(false);
  }, [search, filterDept]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { resetForm(); setEditId(null); setModal(true); };
  const openEdit = (d) => { setForm({ ...d, department_id: d.department_id }); setEditId(d.id); setModal(true); };

  const submit = async () => {
    try {
      const payload = { ...form, age: Number(form.age), experience: Number(form.experience), department_id: Number(form.department_id) };
      if (editId) { await doctorsAPI.update(editId, payload); toast.success('Doctor updated'); }
      else { await doctorsAPI.create(payload); toast.success('Doctor added'); }
      setModal(false); load();
    } catch { toast.error('Failed to save'); }
  };

  const del = async (id) => {
    if (!window.confirm('Remove this doctor?')) return;
    await doctorsAPI.delete(id);
    toast.success('Doctor removed'); load();
  };

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Medical Staff — Doctors</h2>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>{doctors.length} doctors registered</div>
        </div>
        <div style={{ flex: 1 }} />
        <input placeholder="Search doctors…" value={search} onChange={(e) => setSearch(e.target.value)}
          style={{ padding: '9px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#f1f5f9', fontSize: '13px', width: '200px', outline: 'none', fontFamily: 'Outfit, sans-serif' }} />
        <select value={filterDept} onChange={(e) => setFilterDept(e.target.value)}
          style={{ padding: '9px 14px', borderRadius: '10px', background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(255,255,255,0.08)', color: '#f1f5f9', fontSize: '13px', outline: 'none' }}>
          <option value="">All Departments</option>
          {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <button className="btn-primary" onClick={openCreate} style={{ padding: '9px 20px', borderRadius: '10px' }}>+ Add Doctor</button>
      </div>

      {/* Grid view */}
      {loading ? <Loader /> : doctors.length === 0 ? <EmptyState icon="⚕" text="No doctors found" /> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {doctors.map((d) => (
            <div key={d.id} className="glass-card animate-in" style={{ padding: '20px', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg,#00f5c3,transparent)' }} />
              <div style={{ display: 'flex', gap: '14px', marginBottom: '16px' }}>
                <div style={{
                  width: '48px', height: '48px', borderRadius: '14px', flexShrink: 0,
                  background: 'linear-gradient(135deg,rgba(0,245,195,0.15),rgba(0,212,255,0.1))',
                  border: '1px solid rgba(0,245,195,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '20px', fontWeight: 700, color: '#00f5c3',
                }}>{d.name?.charAt(3) || '⚕'}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '2px' }}>{d.name}</div>
                  <div style={{ fontSize: '12px', color: '#00f5c3' }}>{d.specialist}</div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '2px' }}>{d.department?.name}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
                {[
                  { l: 'Experience', v: `${d.experience} yrs` },
                  { l: 'Gender', v: d.gender },
                  { l: 'Age', v: `${d.age} yrs` },
                  { l: 'Phone', v: d.phone },
                ].map(({ l, v }) => (
                  <div key={l} style={{ padding: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', marginBottom: '2px' }}>{l}</div>
                    <div style={{ fontSize: '12px', fontWeight: 600 }}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Badge type={d.status} label={d.status} />
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => openEdit(d)} style={{ padding: '5px 12px', borderRadius: '7px', background: 'rgba(0,245,195,0.1)', border: 'none', color: '#00f5c3', fontSize: '11px', cursor: 'pointer' }}>Edit</button>
                  <button onClick={() => del(d.id)} style={{ padding: '5px 12px', borderRadius: '7px', background: 'rgba(239,68,68,0.1)', border: 'none', color: '#ef4444', fontSize: '11px', cursor: 'pointer' }}>Remove</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editId ? 'Edit Doctor' : 'Add New Doctor'}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
          <FormField label="Full Name" required><Input value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="Dr. Full Name" /></FormField>
          <FormField label="Specialisation" required><Input value={form.specialist} onChange={(e) => setField('specialist', e.target.value)} placeholder="e.g. Cardiologist" /></FormField>
          <FormField label="Gender"><Select value={form.gender} onChange={(e) => setField('gender', e.target.value)}><option>Male</option><option>Female</option><option>Other</option></Select></FormField>
          <FormField label="Age"><Input type="number" value={form.age} onChange={(e) => setField('age', e.target.value)} placeholder="Age" /></FormField>
          <FormField label="Experience (yrs)"><Input type="number" value={form.experience} onChange={(e) => setField('experience', e.target.value)} placeholder="Years" /></FormField>
          <FormField label="Department" required>
            <Select value={form.department_id} onChange={(e) => setField('department_id', e.target.value)}>
              <option value="">Select Dept</option>
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Phone"><Input value={form.phone} onChange={(e) => setField('phone', e.target.value)} placeholder="Mobile" /></FormField>
          <FormField label="Email"><Input value={form.email} onChange={(e) => setField('email', e.target.value)} placeholder="Email" /></FormField>
        </div>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
          <button className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
          <button className="btn-primary" onClick={submit}>{editId ? 'Update' : 'Add Doctor'}</button>
        </div>
      </Modal>
    </div>
  );
}
