import React, { useEffect, useState } from 'react';
import { departmentsAPI } from '../api';
import { Modal, FormField, Input, Loader, EmptyState, useForm } from '../components/ui/Common';
import toast from 'react-hot-toast';

const EMPTY = { name: '', description: '', bed_capacity: 0, occupied_beds: 0 };

export default function DepartmentsPage() {
  const [depts, setDepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setField, resetForm, setForm] = useForm(EMPTY);

  const load = async () => {
    setLoading(true);
    const { data } = await departmentsAPI.list();
    setDepts(data); setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const submit = async () => {
    try {
      const payload = { ...form, bed_capacity: Number(form.bed_capacity), occupied_beds: Number(form.occupied_beds) };
      if (editId) { await departmentsAPI.update(editId, payload); toast.success('Department updated'); }
      else { await departmentsAPI.create(payload); toast.success('Department created'); }
      setModal(false); load();
    } catch { toast.error('Failed to save'); }
  };

  const openEdit = (d) => { setForm({ name: d.name, description: d.description, bed_capacity: d.bed_capacity, occupied_beds: d.occupied_beds }); setEditId(d.id); setModal(true); };

  const DEPT_ICONS = { Cardiology: '♥', Neurology: '🧠', Orthopedics: '🦴', Pediatrics: '⭐', Oncology: '◉', Emergency: '⚡' };

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Departments</h2>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>{depts.length} operational departments</div>
        </div>
        <div style={{ flex: 1 }} />
        <button className="btn-primary" onClick={() => { resetForm(); setEditId(null); setModal(true); }} style={{ padding: '9px 20px', borderRadius: '10px' }}>+ Add Department</button>
      </div>

      {loading ? <Loader /> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
          {depts.map((d) => {
            const rate = d.occupancy_rate;
            const barColor = rate > 80 ? '#ef4444' : rate > 60 ? '#f59e0b' : '#10b981';
            return (
              <div key={d.id} className="glass-card animate-in" style={{ padding: '24px', cursor: 'pointer', transition: 'transform 0.2s, border-color 0.2s', border: selected?.id === d.id ? '1px solid rgba(0,212,255,0.3)' : '1px solid rgba(255,255,255,0.08)' }}
                onClick={() => setSelected(selected?.id === d.id ? null : d)}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(0,212,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                      {DEPT_ICONS[d.name] || '▤'}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '15px' }}>{d.name}</div>
                      <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '2px' }}>{d.description}</div>
                    </div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); openEdit(d); }} style={{ padding: '4px 10px', borderRadius: '7px', background: 'rgba(0,212,255,0.1)', border: 'none', color: '#00d4ff', fontSize: '11px', cursor: 'pointer' }}>Edit</button>
                </div>

                {/* Occupancy bar */}
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}>
                    <span style={{ color: 'rgba(255,255,255,0.5)' }}>Bed Occupancy</span>
                    <span style={{ color: barColor, fontWeight: 700 }}>{d.occupied_beds}/{d.bed_capacity} · {rate}%</span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${rate}%`, background: `linear-gradient(90deg, ${barColor}, ${barColor}88)`, borderRadius: '4px', transition: 'width 1s ease' }} />
                  </div>
                </div>

                {/* Staff counts */}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <div style={{ flex: 1, padding: '8px', background: 'rgba(0,245,195,0.05)', borderRadius: '8px', textAlign: 'center' }}>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#00f5c3' }}>{d.doctor_count}</div>
                    <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Doctors</div>
                  </div>
                  <div style={{ flex: 1, padding: '8px', background: 'rgba(139,92,246,0.05)', borderRadius: '8px', textAlign: 'center' }}>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#8b5cf6' }}>{d.nurse_count}</div>
                    <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Nurses</div>
                  </div>
                </div>

                {/* Expanded staff list */}
                {selected?.id === d.id && (
                  <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    {d.doctors.length > 0 && (
                      <div style={{ marginBottom: '12px' }}>
                        <div style={{ fontSize: '10px', color: 'rgba(0,245,195,0.6)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Doctors</div>
                        {d.doctors.map((doc) => (
                          <div key={doc.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '12px' }}>
                            <span style={{ color: 'rgba(255,255,255,0.7)' }}>{doc.name}</span>
                            <span style={{ color: '#00f5c3', fontSize: '11px' }}>{doc.specialist}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {d.nurses.length > 0 && (
                      <div>
                        <div style={{ fontSize: '10px', color: 'rgba(139,92,246,0.6)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Nurses</div>
                        {d.nurses.map((n) => (
                          <div key={n.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '12px' }}>
                            <span style={{ color: 'rgba(255,255,255,0.7)' }}>{n.name}</span>
                            <span style={{ color: '#8b5cf6', fontSize: '11px' }}>{n.shift} shift</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editId ? 'Edit Department' : 'Add Department'} width="440px">
        <FormField label="Department Name" required><Input value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="e.g. Radiology" /></FormField>
        <FormField label="Description"><Input value={form.description} onChange={(e) => setField('description', e.target.value)} placeholder="Brief description" /></FormField>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
          <FormField label="Bed Capacity"><Input type="number" value={form.bed_capacity} onChange={(e) => setField('bed_capacity', e.target.value)} /></FormField>
          <FormField label="Occupied Beds"><Input type="number" value={form.occupied_beds} onChange={(e) => setField('occupied_beds', e.target.value)} /></FormField>
        </div>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
          <button className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
          <button className="btn-primary" onClick={submit}>{editId ? 'Update' : 'Create'}</button>
        </div>
      </Modal>
    </div>
  );
}
