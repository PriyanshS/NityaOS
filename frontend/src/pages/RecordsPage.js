import React, { useEffect, useState, useCallback } from 'react';
import { recordsAPI, patientsAPI, doctorsAPI } from '../api';
import { Modal, FormField, Input, Select, Textarea, Badge, EmptyState, Loader, useForm } from '../components/ui/Common';
import toast from 'react-hot-toast';

const EMPTY = { patient_id: '', doctor_id: '', care_level: 'OPD', diagnosis: '', medicine: '', prescription: '', visit_date: '', status: 'active' };

export default function RecordsPage() {
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [filterCare, setFilterCare] = useState('');
  const [form, setField, resetForm, setForm] = useForm(EMPTY);

  const load = useCallback(async () => {
    setLoading(true);
    const params = {};
    if (filterCare) params.care_level = filterCare;
    const [r, p, d] = await Promise.all([recordsAPI.list(params), patientsAPI.list({}), doctorsAPI.list({})]);
    setRecords(r.data); setPatients(p.data); setDoctors(d.data); setLoading(false);
  }, [filterCare]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { resetForm(); setEditId(null); setModal(true); };
  const openEdit = (r) => {
    setForm({ patient_id: r.patient_id, doctor_id: r.doctor_id, care_level: r.care_level, diagnosis: r.diagnosis, medicine: r.medicine || '', prescription: r.prescription || '', visit_date: r.visit_date || '', status: r.status });
    setEditId(r.id); setModal(true);
  };

  const submit = async () => {
    try {
      const payload = { ...form, patient_id: Number(form.patient_id), doctor_id: Number(form.doctor_id) };
      if (editId) { await recordsAPI.update(editId, payload); toast.success('Record updated'); }
      else { await recordsAPI.create(payload); toast.success('Record created'); }
      setModal(false); load();
    } catch { toast.error('Failed to save'); }
  };

  const CARE_COLORS = { OPD: '#00d4ff', IPD: '#8b5cf6', Pathology: '#f59e0b', Scans: '#00f5c3' };

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Medical Records</h2>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>{records.length} records total</div>
        </div>
        <div style={{ flex: 1 }} />
        <select value={filterCare} onChange={(e) => setFilterCare(e.target.value)}
          style={{ padding: '9px 14px', borderRadius: '10px', background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(255,255,255,0.08)', color: '#f1f5f9', fontSize: '13px', outline: 'none' }}>
          <option value="">All Care Levels</option>
          {['OPD', 'IPD', 'Pathology', 'Scans'].map(l => <option key={l}>{l}</option>)}
        </select>
        <button className="btn-primary" onClick={openCreate} style={{ padding: '9px 20px', borderRadius: '10px' }}>+ New Record</button>
      </div>

      {loading ? <Loader /> : records.length === 0 ? <EmptyState icon="≡" text="No medical records found" /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {records.map((r) => (
            <div key={r.id} className="glass-card" style={{ padding: '18px 20px', borderLeft: `3px solid ${CARE_COLORS[r.care_level] || '#00d4ff'}` }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: '14px' }}>{r.patient?.name}</span>
                    <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', fontFamily: 'Space Mono, monospace' }}>#{r.id}</span>
                    <Badge type={r.care_level} label={r.care_level} />
                    <Badge type={r.status} label={r.status} />
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#f1f5f9', marginBottom: '4px' }}>{r.diagnosis}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '6px' }}>
                    Dr. {r.doctor?.name} · {r.visit_date}
                  </div>
                  {r.medicine && (
                    <div style={{ fontSize: '12px', color: 'rgba(0,212,255,0.7)', padding: '6px 10px', background: 'rgba(0,212,255,0.05)', borderRadius: '7px', display: 'inline-block' }}>
                      💊 {r.medicine}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                  <button onClick={() => openEdit(r)} style={{ padding: '6px 12px', borderRadius: '8px', background: 'rgba(0,212,255,0.1)', border: 'none', color: '#00d4ff', fontSize: '12px', cursor: 'pointer' }}>Edit</button>
                </div>
              </div>
              {r.prescription && (
                <div style={{ marginTop: '10px', padding: '10px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', fontSize: '12px', color: 'rgba(255,255,255,0.4)', lineHeight: '1.5' }}>
                  📋 {r.prescription}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editId ? 'Edit Medical Record' : 'New Medical Record'} width="580px">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
          <FormField label="Patient" required>
            <Select value={form.patient_id} onChange={(e) => setField('patient_id', e.target.value)}>
              <option value="">Select Patient</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Doctor" required>
            <Select value={form.doctor_id} onChange={(e) => setField('doctor_id', e.target.value)}>
              <option value="">Select Doctor</option>
              {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Care Level">
            <Select value={form.care_level} onChange={(e) => setField('care_level', e.target.value)}>
              {['OPD', 'IPD', 'Pathology', 'Scans'].map(l => <option key={l}>{l}</option>)}
            </Select>
          </FormField>
          <FormField label="Visit Date"><Input type="date" value={form.visit_date} onChange={(e) => setField('visit_date', e.target.value)} /></FormField>
        </div>
        <FormField label="Diagnosis" required><Input value={form.diagnosis} onChange={(e) => setField('diagnosis', e.target.value)} placeholder="Primary diagnosis" /></FormField>
        <FormField label="Medications"><Input value={form.medicine} onChange={(e) => setField('medicine', e.target.value)} placeholder="e.g. Paracetamol 500mg, Amoxicillin 250mg" /></FormField>
        <FormField label="Prescription / Notes"><Textarea value={form.prescription} onChange={(e) => setField('prescription', e.target.value)} placeholder="Detailed prescription and instructions…" /></FormField>
        <FormField label="Status"><Select value={form.status} onChange={(e) => setField('status', e.target.value)}><option value="active">Active</option><option value="completed">Completed</option></Select></FormField>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
          <button className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
          <button className="btn-primary" onClick={submit}>{editId ? 'Update Record' : 'Create Record'}</button>
        </div>
      </Modal>
    </div>
  );
}
