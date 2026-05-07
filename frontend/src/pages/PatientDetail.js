import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { patientsAPI, billsAPI } from '../api';
import { Badge, Loader } from '../components/ui/Common';

function TimelineItem({ item, index }) {
  const colors = { OPD: '#00d4ff', IPD: '#8b5cf6', Pathology: '#f59e0b', Scans: '#00f5c3' };
  const color = colors[item.care_level] || '#00d4ff';
  return (
    <div style={{ display: 'flex', gap: '16px', animationDelay: `${index * 60}ms` }} className="animate-in">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: color, boxShadow: `0 0 8px ${color}`, marginTop: '4px' }} />
        <div style={{ width: '1px', flex: 1, background: 'rgba(255,255,255,0.06)', marginTop: '6px' }} />
      </div>
      <div style={{ flex: 1, paddingBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', fontFamily: 'Space Mono, monospace' }}>{item.date}</span>
          <Badge type={item.care_level} label={item.care_level} />
          <Badge type={item.status} label={item.status} />
        </div>
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '16px', borderLeft: `3px solid ${color}` }}>
          <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px', color: '#f1f5f9' }}>{item.diagnosis}</div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginBottom: '6px' }}>
            <span style={{ color }}>{item.doctor_name}</span> · {item.doctor_specialist}
          </div>
          {item.medicine && (
            <div style={{ marginTop: '10px', padding: '10px 12px', background: 'rgba(0,212,255,0.05)', borderRadius: '8px' }}>
              <div style={{ fontSize: '10px', color: 'rgba(0,212,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>Medications</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>{item.medicine}</div>
            </div>
          )}
          {item.prescription && (
            <div style={{ marginTop: '8px', fontSize: '12px', color: 'rgba(255,255,255,0.45)', lineHeight: '1.5' }}>{item.prescription}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PatientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('timeline');

  useEffect(() => {
    Promise.all([
      patientsAPI.get(id),
      patientsAPI.timeline(id),
      billsAPI.list({ patient_id: id }),
    ]).then(([p, t, b]) => {
      setPatient(p.data);
      setTimeline(t.data);
      setBills(b.data);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <Loader />;
  if (!patient) return <div style={{ padding: 40, color: 'rgba(255,255,255,0.3)' }}>Patient not found</div>;

  const activeRecord = patient.medical_records?.find(r => r.status === 'active');
  const totalBilled = bills.reduce((s, b) => s + b.total_amount, 0);
  const totalPaid = bills.reduce((s, b) => s + b.paid_amount, 0);

  const TABS = ['timeline', 'records', 'bills'];

  return (
    <div className="animate-in">
      {/* Back */}
      <button onClick={() => navigate('/patients')} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', fontSize: '13px', cursor: 'pointer', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '6px' }}>
        ← Back to Patients
      </button>

      {/* Patient 360 Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr 260px', gap: '16px', alignItems: 'start' }}>

        {/* Left: Personal Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="glass-card" style={{ padding: '24px' }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{
                width: '64px', height: '64px', borderRadius: '50%', margin: '0 auto 12px',
                background: 'linear-gradient(135deg, rgba(0,212,255,0.2), rgba(0,245,195,0.2))',
                border: '2px solid rgba(0,212,255,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '24px', fontWeight: 700, color: '#00d4ff',
              }}>
                {patient.name?.charAt(0)}
              </div>
              <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '4px' }}>{patient.name}</div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', fontFamily: 'Space Mono, monospace' }}>Patient #{patient.id}</div>
            </div>
            {[
              { label: 'Gender', value: patient.gender },
              { label: 'Age', value: `${patient.age} years` },
              { label: 'Blood Group', value: patient.blood_group, highlight: true },
              { label: 'Phone', value: patient.phone },
              { label: 'Email', value: patient.email || '—' },
            ].map(({ label, value, highlight }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</span>
                <span style={{ fontSize: '12px', fontWeight: 600, color: highlight ? '#ef4444' : '#f1f5f9' }}>{value}</span>
              </div>
            ))}
          </div>
          {patient.address && (
            <div className="glass-card" style={{ padding: '16px' }}>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Address</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', lineHeight: '1.5' }}>{patient.address}</div>
            </div>
          )}
          {/* Bill Summary */}
          <div className="glass-card" style={{ padding: '16px' }}>
            <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>Financial Summary</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>Total Billed</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#f1f5f9' }}>₹{totalBilled.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>Total Paid</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#10b981' }}>₹{totalPaid.toLocaleString()}</span>
            </div>
            {totalBilled > totalPaid && (
              <div style={{ padding: '8px 12px', background: 'rgba(245,158,11,0.1)', borderRadius: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '11px', color: '#f59e0b', fontWeight: 600 }}>₹{(totalBilled - totalPaid).toLocaleString()} Pending</div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Timeline / Records */}
        <div>
          {/* Active Case Banner */}
          {activeRecord && (
            <div style={{ marginBottom: '16px', padding: '16px 20px', borderRadius: '14px', background: 'linear-gradient(135deg, rgba(0,212,255,0.08), rgba(0,245,195,0.05))', border: '1px solid rgba(0,212,255,0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00d4ff', animation: 'pulse-glow 2s infinite' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '12px', color: 'rgba(0,212,255,0.7)', marginBottom: '2px' }}>Active Case · {activeRecord.care_level}</div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>{activeRecord.diagnosis}</div>
                </div>
                <Badge type={activeRecord.care_level} label={activeRecord.care_level} />
              </div>
            </div>
          )}

          {/* Tabs */}
          <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '12px', width: 'fit-content' }}>
            {TABS.map((t) => (
              <button key={t} onClick={() => setActiveTab(t)} style={{
                padding: '7px 18px', borderRadius: '9px', border: 'none', fontSize: '12px', fontWeight: 600,
                background: activeTab === t ? 'rgba(0,212,255,0.12)' : 'transparent',
                color: activeTab === t ? '#00d4ff' : 'rgba(255,255,255,0.35)',
                cursor: 'pointer', textTransform: 'capitalize', fontFamily: 'Outfit, sans-serif',
                transition: 'all 0.2s',
              }}>{t}</button>
            ))}
          </div>

          {activeTab === 'timeline' && (
            <div>
              {timeline.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.2)', fontSize: '13px' }}>No medical history yet</div>
              ) : timeline.map((item, i) => <TimelineItem key={item.id} item={item} index={i} />)}
            </div>
          )}

          {activeTab === 'records' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {(patient.medical_records || []).map((r) => (
                <div key={r.id} className="glass-card" style={{ padding: '16px 20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: '4px' }}>{r.diagnosis}</div>
                      <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>{r.doctor?.name} · {r.visit_date}</div>
                      {r.medicine && <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '6px' }}>{r.medicine}</div>}
                    </div>
                    <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                      <Badge type={r.care_level} label={r.care_level} />
                      <Badge type={r.status} label={r.status} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'bills' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {bills.map((b) => (
                <div key={b.id} className="glass-card" style={{ padding: '16px 20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div style={{ fontWeight: 600 }}>Bill #{b.id}</div>
                    <Badge type={b.status} label={b.status} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', fontSize: '12px' }}>
                    {[
                      { l: 'Consultation', v: b.consultation_fee },
                      { l: 'Medicine', v: b.medicine_cost },
                      { l: 'Procedure', v: b.procedure_cost },
                      { l: 'Room', v: b.room_charges },
                      { l: 'Lab', v: b.lab_charges },
                    ].map(({ l, v }) => v > 0 && (
                      <div key={l} style={{ padding: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                        <div style={{ color: 'rgba(255,255,255,0.35)', marginBottom: '2px' }}>{l}</div>
                        <div style={{ fontWeight: 600 }}>₹{v.toLocaleString()}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700 }}>Total: ₹{b.total_amount.toLocaleString()}</span>
                    <span style={{ fontSize: '13px', color: '#10b981' }}>Paid: ₹{b.paid_amount.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Medications & Appointments */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {activeRecord && activeRecord.medicine && (
            <div className="glass-card" style={{ padding: '20px' }}>
              <div style={{ fontSize: '11px', color: 'rgba(0,245,195,0.6)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>Active Medications</div>
              {activeRecord.medicine.split(',').map((m, i) => (
                <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '13px', color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#00f5c3', fontSize: '8px' }}>●</span>
                  {m.trim()}
                </div>
              ))}
            </div>
          )}

          {activeRecord && activeRecord.prescription && (
            <div className="glass-card" style={{ padding: '20px' }}>
              <div style={{ fontSize: '11px', color: 'rgba(0,212,255,0.6)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>Prescription Notes</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', lineHeight: '1.7' }}>{activeRecord.prescription}</div>
            </div>
          )}

          <div className="glass-card" style={{ padding: '20px' }}>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>Case Summary</div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>
              <div style={{ marginBottom: '8px' }}>Total visits: <strong style={{ color: '#f1f5f9' }}>{timeline.length}</strong></div>
              <div style={{ marginBottom: '8px' }}>Active cases: <strong style={{ color: '#00d4ff' }}>{patient.medical_records?.filter(r => r.status === 'active').length || 0}</strong></div>
              <div>Since: <strong style={{ color: '#f1f5f9' }}>{patient.created_at ? new Date(patient.created_at).toLocaleDateString('en-IN') : '—'}</strong></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
