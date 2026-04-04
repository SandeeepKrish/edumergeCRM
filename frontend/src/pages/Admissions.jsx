import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Eye, Search, DollarSign, CheckCircle, Clock, Layers } from 'lucide-react';

const STATUS_COLORS = {
  Allocated: 'bg-cyan-500/20 text-cyan-300',
  Confirmed: 'bg-emerald-500/20 text-emerald-300',
  Cancelled: 'bg-red-500/20 text-red-300',
};

const FEE_COLORS = {
  Pending: 'bg-amber-500/20 text-amber-300',
  Paid: 'bg-emerald-500/20 text-emerald-300',
};

const QUOTA_COLORS = {
  'KCET': 'bg-violet-500/20 text-violet-300',
  'COMEDK': 'bg-cyan-500/20 text-cyan-300',
  'Management': 'bg-emerald-500/20 text-emerald-300',
  'NRI': 'bg-amber-500/20 text-amber-300',
};

export default function Admissions() {
  const navigate = useNavigate();
  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterFee, setFilterFee] = useState('');
  const [filterQuota, setFilterQuota] = useState('');

  useEffect(() => { fetchAdmissions(); }, [filterStatus, filterFee, filterQuota]);

  const fetchAdmissions = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterFee) params.feeStatus = filterFee;
      if (filterQuota) params.quotaType = filterQuota;
      const { data } = await api.get('/admissions', { params });
      setAdmissions(data);
    } catch (e) {
      toast.error('Failed to load admissions');
    } finally {
      setLoading(false);
    }
  };

  const filtered = admissions.filter(a => {
    const name = `${a.applicant?.firstName || ''} ${a.applicant?.lastName || ''}`.toLowerCase();
    const adm = (a.admissionNumber || '').toLowerCase();
    return name.includes(search.toLowerCase()) || adm.includes(search.toLowerCase());
  });

  const updateFee = async (id, status) => {
    try {
      await api.patch(`/admissions/${id}/fee`, { feeStatus: status });
      toast.success('Fee updated');
      fetchAdmissions();
    } catch (e) {
      toast.error('Failed');
    }
  };

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Admissions</h1>
          <p className="text-slate-400 text-sm">{admissions.length} total admission records</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total', value: admissions.length, icon: Clock, color: 'text-blue-400' },
          { label: 'Seats Assigned', value: admissions.filter(a => ['Allocated', 'Confirmed'].includes(a.status)).length, icon: Layers, color: 'text-cyan-400' },
          { label: 'Confirmed', value: admissions.filter(a => a.status === 'Confirmed').length, icon: CheckCircle, color: 'text-emerald-400' },
          { label: 'Fee Pending', value: admissions.filter(a => a.feeStatus === 'Pending' && a.status !== 'Cancelled').length, icon: DollarSign, color: 'text-amber-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex items-center gap-3">
            <Icon className={`w-5 h-5 ${color}`} />
            <div>
              <p className="text-2xl font-bold text-white">{value}</p>
              <p className="text-slate-400 text-xs">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or admission number..."
            className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:border-violet-500" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="bg-slate-800 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-violet-500">
          <option value="">All Statuses</option>
          <option value="Allocated">Allocated</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <select value={filterFee} onChange={e => setFilterFee(e.target.value)}
          className="bg-slate-800 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-violet-500">
          <option value="">All Fee Status</option>
          <option value="Pending">Fee Pending</option>
          <option value="Paid">Fee Paid</option>
        </select>
        <select value={filterQuota} onChange={e => setFilterQuota(e.target.value)}
          className="bg-slate-800 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-violet-500">
          <option value="">All Quotas</option>
          {['KCET', 'COMEDK', 'Management', 'NRI', 'SNQ'].map(q => <option key={q} value={q}>{q}</option>)}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-900/50">
                <tr className="text-slate-400 text-xs">
                  <th className="text-left px-4 py-3">Student</th>
                  <th className="text-left px-4 py-3">Program</th>
                  <th className="text-center px-4 py-3">Quota</th>
                  <th className="text-center px-4 py-3">Mode</th>
                  <th className="text-center px-4 py-3">Fee Status</th>
                  <th className="text-left px-4 py-3">Admission No.</th>
                  <th className="text-center px-4 py-3">Status</th>
                  <th className="text-center px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {filtered.map(adm => (
                  <tr key={adm._id} className="hover:bg-slate-700/20 transition">
                    <td className="px-4 py-3">
                      <p className="text-white font-medium">{adm.applicant?.firstName} {adm.applicant?.lastName}</p>
                      <p className="text-slate-500 text-xs">{adm.applicant?.category} · {adm.academicYear?.year}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-slate-300">{adm.program?.name}</p>
                      <p className="text-slate-500 text-xs">{adm.program?.code}</p>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${QUOTA_COLORS[adm.quotaType] || 'bg-slate-500/20 text-slate-300'}`}>
                        {adm.quotaType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-slate-300 text-xs">{adm.admissionMode}</td>
                    <td className="px-4 py-3 text-center">
                      {adm.status !== 'Confirmed' ? (
                        <button
                          onClick={() => updateFee(adm._id, adm.feeStatus === 'Paid' ? 'Pending' : 'Paid')}
                          className={`px-2 py-0.5 rounded-full text-xs font-medium cursor-pointer border transition ${FEE_COLORS[adm.feeStatus]} hover:opacity-80`}
                        >
                          {adm.feeStatus}
                        </button>
                      ) : (
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${FEE_COLORS[adm.feeStatus]}`}>{adm.feeStatus}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {adm.admissionNumber ? (
                        <span className="text-emerald-400 font-mono text-xs">{adm.admissionNumber}</span>
                      ) : (
                        <span className="text-slate-600 text-xs">Not assigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[adm.status] || 'bg-slate-500/20 text-slate-300'}`}>
                        {adm.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => navigate(`/applicants/${adm.applicant?._id || adm.applicant}`)}
                        className="text-slate-400 hover:text-violet-400 transition"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-16 text-slate-500 text-sm">No admission records found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
