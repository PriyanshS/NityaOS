import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { dashboardAPI } from '../api';
import { StatCard, Badge, Loader } from '../components/ui/Common';

const COLORS = ['#00d4ff', '#8b5cf6', '#f59e0b', '#00f5c3'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '10px 14px', fontSize: '12px' }}>
      <div style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>{label}</div>
      {payload.map((p, i) => <div key={i} style={{ color: p.fill || '#00d4ff' }}>{p.name}: <strong>{p.value}</strong></div>)}
    </div>
  );
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);

  useEffect(() => {
    if (user?.role === 'patient') {
      setLoading(false);
      return;
    }
    dashboardAPI.stats().then(({ data }) => { setStats(data); setLoading(false); });
  }, [user]);

  if (loading) return <Loader />;

  if (user?.role === 'patient') {
    return (
      <div className="animate-in" style={{ padding: '40px', maxWidth: '800px' }}>
        <div className="glass-card" style={{ padding: '32px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 600, color: '#f1f5f9', marginBottom: '8px' }}>Welcome back, {user.name}</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', lineHeight: '1.6' }}>
            To view your detailed medical records, treatment timelines, and billing information, please visit your personal profile.
          </p>
          <button 
            onClick={() => navigate(`/patients/${user.ref_id}`)}
            style={{ marginTop: '24px', padding: '12px 24px', borderRadius: '8px', background: 'linear-gradient(135deg, #00d4ff, #00f5c3)', color: '#000', fontWeight: 600, border: 'none', cursor: 'pointer' }}
          >
            Go to My Profile →
          </button>
        </div>
      </div>
    );
  }

  const occupancy = stats.department_occupancy || [];
  const careLevelData = stats.care_level_breakdown || [];

  return (
    <div className="animate-in">
      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <StatCard label="Total Patients" value={stats.total_patients} icon="◈" color="#00d4ff" sub="All registered patients" />
        <StatCard label="Active Doctors" value={stats.total_doctors} icon="⚕" color="#00f5c3" sub="Currently on duty" />
        <StatCard label="Nursing Staff" value={stats.total_nurses} icon="♡" color="#8b5cf6" sub="All shifts" />
        <StatCard label="Departments" value={stats.total_departments} icon="▤" color="#f59e0b" sub="Operational units" />
        <StatCard label="Active Cases" value={stats.active_records} icon="≡" color="#ef4444" sub="Open medical records" />
        <StatCard label="Revenue (₹)" value={`₹${(stats.total_revenue / 1000).toFixed(0)}K`} icon="◎" color="#10b981" sub={`₹${(stats.pending_revenue / 1000).toFixed(0)}K pending`} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        {/* Department Heatmap */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Departmental Bed Occupancy</div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginBottom: '20px' }}>Real-time capacity heatmap</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {occupancy.map((d) => (
              <div key={d.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '12px' }}>
                  <span style={{ color: 'rgba(255,255,255,0.7)' }}>{d.name}</span>
                  <span style={{ color: d.rate > 80 ? '#ef4444' : d.rate > 60 ? '#f59e0b' : '#10b981', fontWeight: 600 }}>
                    {d.occupied}/{d.capacity} beds · {d.rate}%
                  </span>
                </div>
                <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: '3px',
                    width: `${d.rate}%`,
                    background: d.rate > 80 ? 'linear-gradient(90deg,#ef4444,#f59e0b)' :
                      d.rate > 60 ? 'linear-gradient(90deg,#f59e0b,#00d4ff)' :
                        'linear-gradient(90deg,#10b981,#00f5c3)',
                    transition: 'width 0.8s ease',
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Care Level Pie */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Care Level Distribution</div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginBottom: '8px' }}>Breakdown by visit type</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={careLevelData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                dataKey="count" nameKey="level" paddingAngle={3}>
                {careLevelData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', marginTop: '4px' }}>
            {careLevelData.map((d, i) => (
              <div key={d.level} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: COLORS[i % COLORS.length] }} />
                {d.level} ({d.count})
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Occupancy bar chart + Recent Records */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '16px' }}>
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Beds by Department</div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginBottom: '16px' }}>Occupied vs Total capacity</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={occupancy} barGap={4}>
              <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="capacity" fill="rgba(255,255,255,0.06)" radius={[4, 4, 0, 0]} name="Capacity" />
              <Bar dataKey="occupied" fill="#00d4ff" radius={[4, 4, 0, 0]} name="Occupied" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent records */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Recent Records</div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginBottom: '16px' }}>Latest medical activities</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {(stats.recent_records || []).map((r) => (
              <div key={r.id} style={{
                padding: '12px 14px', borderRadius: '12px',
                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                cursor: 'pointer', transition: 'background 0.2s',
              }}
                onClick={() => navigate(`/patients/${r.id}`)}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.patient}</div>
                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>{r.doctor} · {r.date}</div>
                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.diagnosis}</div>
                  </div>
                  <Badge type={r.care_level} label={r.care_level} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
