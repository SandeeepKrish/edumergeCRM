import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Users, GraduationCap, Grid3X3, CheckCircle, AlertCircle,
  TrendingUp, Clock, DollarSign, BookOpen, Layers
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { useAuth } from '../context/AuthContext';

const QUOTA_COLORS = {
  KCET: '#6366f1',
  COMEDK: '#06b6d4',
  Management: '#10b981',
  NRI: '#f59e0b',
  SNQ: '#ec4899',
};

const StatCard = ({ icon: Icon, label, value, sub, color, gradient, onClick }) => (
  <div 
    onClick={onClick}
    className={`relative overflow-hidden rounded-xl p-5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 ${onClick ? 'cursor-pointer hover:scale-[1.03] hover:border-slate-500 hover:shadow-lg hover:shadow-violet-500/10 transition-all active:scale-[0.98]' : ''}`}
  >
    <div className={`absolute top-0 right-0 w-24 h-24 rounded-full opacity-10 -mr-6 -mt-6 ${gradient}`} />
    <div className={`inline-flex p-2.5 rounded-lg mb-3 ${color}`}>
      <Icon className="w-5 h-5" />
    </div>
    <p className="text-3xl font-bold text-slate-800 dark:text-white">{value ?? '—'}</p>
    <p className="text-slate-400 dark:text-slate-500 dark:text-slate-400 text-sm mt-0.5">{label}</p>
    {sub && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{sub}</p>}
  </div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/academic-years').then(r => {
      setYears(r.data);
      const current = r.data.find(y => y.isCurrent);
      if (current) setSelectedYear(current._id);
    });
  }, []);

  useEffect(() => {
    fetchStats();
  }, [selectedYear]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const params = selectedYear ? { academicYear: selectedYear } : {};
      const { data } = await api.get('/dashboard', { params });
      setStats(data);
    } catch (err) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const quotaChartData = stats
    ? Object.entries(stats.quotaSummary).map(([type, val]) => ({
        name: type, Total: val.total, Filled: val.filled, Available: val.available,
      }))
    : [];

  const pieData = stats
    ? (stats.applicants.byStatus || []).map(s => ({ name: s._id, value: s.count }))
    : [];

  const PIE_COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Dashboard</h1>
          <p className="text-slate-400 dark:text-slate-500 dark:text-slate-400 text-sm">Welcome back, {user?.name} · {user?.role}</p>
        </div>
        <select
          value={selectedYear}
          onChange={e => setSelectedYear(e.target.value)}
          className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-violet-500"
        >
          <option value="">All Years</option>
          {years.map(y => (
            <option key={y._id} value={y._id}>{y.year}{y.isCurrent ? ' (Current)' : ''}</option>
          ))}
        </select>
      </div>

      {/* Stat cards */}
      {stats && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={GraduationCap} label="Total Intake" value={stats.overview.totalIntake}
              color="text-violet-400 bg-violet-500/10" gradient="bg-violet-500" onClick={() => navigate('/seat-matrix')} />
            <StatCard icon={TrendingUp} label="Seats Filled" value={stats.overview.totalFilled}
              sub={`${stats.overview.fillPercentage}% fill rate`}
              color="text-cyan-400 bg-cyan-500/10" gradient="bg-cyan-500" onClick={() => navigate('/seat-matrix')} />
            <StatCard icon={Grid3X3} label="Remaining Seats" value={stats.overview.totalRemaining}
              color="text-emerald-400 bg-emerald-500/10" gradient="bg-emerald-500" onClick={() => navigate('/seat-matrix')} />
            <StatCard icon={Users} label="Total Applicants" value={stats.applicants.total}
              color="text-amber-400 bg-amber-500/10" gradient="bg-amber-500" onClick={() => navigate('/applicants')} />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={CheckCircle} label="Confirmed Admissions" value={stats.admissions.confirmed}
              color="text-emerald-400 bg-emerald-500/10" gradient="bg-emerald-500" onClick={() => navigate('/admissions')} />
            <StatCard icon={Layers} label="Seats Assigned" value={stats.admissions.allocated}
              sub="Allocated + Confirmed admissions"
              color="text-cyan-400 bg-cyan-500/10" gradient="bg-cyan-500" onClick={() => navigate('/admissions')} />
            <StatCard icon={DollarSign} label="Fee Pending" value={stats.admissions.pendingFee}
              color="text-red-400 bg-red-500/10" gradient="bg-red-500" onClick={() => navigate('/admissions')} />
            <StatCard icon={Clock} label="Total Admissions" value={stats.admissions.total}
              color="text-blue-400 bg-blue-500/10" gradient="bg-blue-500" onClick={() => navigate('/admissions')} />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quota Bar Chart */}
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5">
              <h3 className="text-slate-800 dark:text-white font-semibold mb-4">Quota-wise Seat Distribution</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={quotaChartData} barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} labelStyle={{ color: '#f8fafc' }} />
                  <Bar dataKey="Total" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Filled" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Available" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Applicant Status Pie */}
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5">
              <h3 className="text-slate-800 dark:text-white font-semibold mb-4">Applicant Status Breakdown</h3>
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
                      {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
                    <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-48 text-slate-400 dark:text-slate-500 text-sm">No applicant data yet</div>
              )}
            </div>
          </div>

          {/* Program-wise table */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5">
            <h3 className="text-slate-800 dark:text-white font-semibold mb-4">Program-wise Seat Status</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-slate-400 dark:text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                    <th className="text-left pb-3">Program</th>
                    <th className="text-center pb-3">Type</th>
                    <th className="text-center pb-3">Intake</th>
                    <th className="text-center pb-3">Filled</th>
                    <th className="text-center pb-3">Remaining</th>
                    <th className="text-left pb-3">Fill Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {stats.programData.map((p, i) => {
                    const pct = p.totalIntake > 0 ? Math.round((p.filledSeats / p.totalIntake) * 100) : 0;
                    return (
                      <tr key={i} className="text-slate-600 dark:text-slate-300">
                        <td className="py-3">
                          <p className="font-medium text-slate-800 dark:text-white">{p.programName}</p>
                          <p className="text-xs text-slate-400 dark:text-slate-500">{p.programCode}</p>
                        </td>
                        <td className="text-center">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.courseType === 'UG' ? 'bg-violet-500/20 text-violet-300' : 'bg-cyan-500/20 text-cyan-300'}`}>
                            {p.courseType}
                          </span>
                        </td>
                        <td className="text-center font-medium">{p.totalIntake}</td>
                        <td className="text-center text-cyan-400 font-medium">{p.filledSeats}</td>
                        <td className="text-center text-emerald-400 font-medium">{p.remainingSeats}</td>
                        <td className="w-40">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-slate-700 rounded-full h-1.5">
                              <div
                                className={`h-1.5 rounded-full ${pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-xs text-slate-400 dark:text-slate-500 dark:text-slate-400 w-8">{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {stats.programData.length === 0 && (
                <p className="text-center text-slate-400 dark:text-slate-500 py-8 text-sm">No programs configured yet</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
