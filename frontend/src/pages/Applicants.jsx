import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Plus, Search, Eye, FileText, Filter } from 'lucide-react';

const STATUS_COLORS = {
  'Applied': 'bg-slate-500/20 text-slate-300',
  'Documents Pending': 'bg-amber-500/20 text-amber-300',
  'Documents Verified': 'bg-blue-500/20 text-blue-300',
  'Seat Allocated': 'bg-cyan-500/20 text-cyan-300',
  'Confirmed': 'bg-emerald-500/20 text-emerald-300',
  'Rejected': 'bg-red-500/20 text-red-300',
};

const QUOTA_COLORS = {
  'KCET': 'bg-violet-500/20 text-violet-300',
  'COMEDK': 'bg-cyan-500/20 text-cyan-300',
  'Management': 'bg-emerald-500/20 text-emerald-300',
  'NRI': 'bg-amber-500/20 text-amber-300',
};

export default function Applicants() {
  const navigate = useNavigate();
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterQuota, setFilterQuota] = useState('');

  useEffect(() => { fetchApplicants(); }, [filterStatus, filterQuota]);

  const fetchApplicants = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterQuota) params.quotaType = filterQuota;
      const { data } = await api.get('/applicants', { params });
      setApplicants(data);
    } catch (e) {
      toast.error('Failed to load applicants');
    } finally {
      setLoading(false);
    }
  };

  const filtered = applicants.filter(a => {
    const name = `${a.firstName} ${a.lastName}`.toLowerCase();
    return name.includes(search.toLowerCase()) || a.email?.toLowerCase().includes(search.toLowerCase());
  });

  const docSummary = (docs = []) => {
    const pending = docs.filter(d => d.status === 'Pending').length;
    const verified = docs.filter(d => d.status === 'Verified').length;
    return { pending, verified, total: docs.length };
  };

  return (
    <div className="space-y-5 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Applicants</h1>
          <p className="text-slate-400 text-sm">{applicants.length} total applicants</p>
        </div>
        <button
          onClick={() => navigate('/applicants/new')}
          className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition"
        >
          <Plus className="w-4 h-4" /> New Applicant
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..."
            className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:border-violet-500" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="bg-slate-800 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-violet-500">
          <option value="">All Statuses</option>
          {Object.keys(STATUS_COLORS).map(s => <option key={s} value={s}>{s}</option>)}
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
                  <th className="text-left px-4 py-3">Applicant</th>
                  <th className="text-left px-4 py-3">Program</th>
                  <th className="text-center px-4 py-3">Quota</th>
                  <th className="text-center px-4 py-3">Category</th>
                  <th className="text-center px-4 py-3">Marks %</th>
                  <th className="text-center px-4 py-3">Documents</th>
                  <th className="text-center px-4 py-3">Status</th>
                  <th className="text-center px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {filtered.map(a => {
                  const doc = docSummary(a.documents);
                  return (
                    <tr key={a._id} className="hover:bg-slate-700/20 transition">
                      <td className="px-4 py-3">
                        <p className="text-white font-medium">{a.firstName} {a.lastName}</p>
                        <p className="text-slate-500 text-xs">{a.email}</p>
                        <p className="text-slate-500 text-xs">{a.phone}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-slate-300">{a.program?.name || '—'}</p>
                        <p className="text-slate-500 text-xs">{a.academicYear?.year}</p>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${QUOTA_COLORS[a.quotaType] || 'bg-slate-500/20 text-slate-300'}`}>
                          {a.quotaType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-slate-300">{a.category}</td>
                      <td className="px-4 py-3 text-center text-slate-300">{a.qualifyingMarks}%</td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <span className={`text-xs font-medium ${doc.pending > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                            {doc.verified}/{doc.total}
                          </span>
                          <FileText className="w-3 h-3 text-slate-500" />
                        </div>
                        {doc.pending > 0 && <p className="text-xs text-amber-500">{doc.pending} pending</p>}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[a.status] || 'bg-slate-500/20 text-slate-300'}`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => navigate(`/applicants/${a._id}`)}
                          className="text-slate-400 hover:text-violet-400 transition"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-16 text-slate-500 text-sm">
                <Users /> No applicants found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Users() {
  return <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 mx-auto mb-2 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zm8 2c1.66 0 3 1.34 3 3v2M21 11a4 4 0 10-8 0" /></svg>;
}
