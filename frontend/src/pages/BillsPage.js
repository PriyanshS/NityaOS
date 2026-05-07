import React, { useEffect, useState, useCallback } from 'react';
import { billsAPI } from '../api';
import { Badge, EmptyState, Loader, Modal } from '../components/ui/Common';
import toast from 'react-hot-toast';

export default function BillsPage() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [payModal, setPayModal] = useState(null);
  const [payAmount, setPayAmount] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const params = {};
    if (filterStatus) params.status = filterStatus;
    const { data } = await billsAPI.list(params);
    setBills(data); setLoading(false);
  }, [filterStatus]);

  useEffect(() => { load(); }, [load]);

  const handlePay = async () => {
    try {
      await billsAPI.pay(payModal.id, Number(payAmount));
      toast.success('Payment recorded');
      setPayModal(null); load();
    } catch { toast.error('Payment failed'); }
  };

  const totalRevenue = bills.reduce((s, b) => s + b.total_amount, 0);
  const collected = bills.reduce((s, b) => s + b.paid_amount, 0);
  const pending = totalRevenue - collected;

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Billing & Payments</h2>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>{bills.length} invoices</div>
        </div>
        <div style={{ flex: 1 }} />
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
          style={{ padding: '9px 14px', borderRadius: '10px', background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(255,255,255,0.08)', color: '#f1f5f9', fontSize: '13px', outline: 'none' }}>
          <option value="">All Status</option>
          {['pending', 'partial', 'paid'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total Billed', value: `₹${totalRevenue.toLocaleString()}`, color: '#00d4ff' },
          { label: 'Collected', value: `₹${collected.toLocaleString()}`, color: '#10b981' },
          { label: 'Outstanding', value: `₹${pending.toLocaleString()}`, color: '#f59e0b' },
        ].map(({ label, value, color }) => (
          <div key={label} className="glass-card" style={{ padding: '20px 24px' }}>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '8px' }}>{label}</div>
            <div style={{ fontSize: '28px', fontWeight: 800, color, letterSpacing: '-0.5px' }}>{value}</div>
          </div>
        ))}
      </div>

      {loading ? <Loader /> : bills.length === 0 ? <EmptyState icon="◎" text="No bills found" /> : (
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {['Bill #', 'Patient', 'Consult', 'Medicine', 'Procedure', 'Room', 'Lab', 'Total', 'Paid', 'Due', 'Status', ''].map(h => (
                  <th key={h} style={{ padding: '12px 12px', textAlign: 'left', fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.8px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bills.map((b) => {
                const due = b.total_amount - b.paid_amount;
                return (
                  <tr key={b.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '13px 12px', fontSize: '11px', color: 'rgba(0,212,255,0.6)', fontFamily: 'Space Mono, monospace' }}>#{b.id}</td>
                    <td style={{ padding: '13px 12px', fontWeight: 600, fontSize: '13px', whiteSpace: 'nowrap' }}>{b.patient?.name}</td>
                    {[b.consultation_fee, b.medicine_cost, b.procedure_cost, b.room_charges, b.lab_charges].map((v, i) => (
                      <td key={i} style={{ padding: '13px 12px', fontSize: '12px', color: v > 0 ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.2)' }}>
                        {v > 0 ? `₹${v.toLocaleString()}` : '—'}
                      </td>
                    ))}
                    <td style={{ padding: '13px 12px', fontSize: '13px', fontWeight: 700, color: '#f1f5f9' }}>₹{b.total_amount.toLocaleString()}</td>
                    <td style={{ padding: '13px 12px', fontSize: '12px', color: '#10b981' }}>₹{b.paid_amount.toLocaleString()}</td>
                    <td style={{ padding: '13px 12px', fontSize: '12px', color: due > 0 ? '#f59e0b' : '#10b981', fontWeight: 600 }}>
                      {due > 0 ? `₹${due.toLocaleString()}` : '✓'}
                    </td>
                    <td style={{ padding: '13px 12px' }}><Badge type={b.status} label={b.status} /></td>
                    <td style={{ padding: '13px 12px' }}>
                      {b.status !== 'paid' && (
                        <button onClick={() => { setPayModal(b); setPayAmount(String(b.total_amount - b.paid_amount)); }} style={{ padding: '5px 10px', borderRadius: '7px', background: 'rgba(16,185,129,0.1)', border: 'none', color: '#10b981', fontSize: '11px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                          Record Payment
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={!!payModal} onClose={() => setPayModal(null)} title="Record Payment" width="400px">
        {payModal && (
          <div>
            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', marginBottom: '20px' }}>
              <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>{payModal.patient?.name}</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>Total: ₹{payModal.total_amount.toLocaleString()} · Paid: ₹{payModal.paid_amount.toLocaleString()}</div>
              <div style={{ fontSize: '13px', color: '#f59e0b', marginTop: '4px', fontWeight: 600 }}>Due: ₹{(payModal.total_amount - payModal.paid_amount).toLocaleString()}</div>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Total Paid Amount (₹)</label>
              <input type="number" value={payAmount} onChange={(e) => setPayAmount(e.target.value)}
                style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#f1f5f9', fontSize: '16px', outline: 'none', fontFamily: 'Outfit, sans-serif' }} />
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button className="btn-ghost" onClick={() => setPayModal(null)}>Cancel</button>
              <button className="btn-primary" onClick={handlePay}>Confirm Payment</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
