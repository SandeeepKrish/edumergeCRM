import { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Plus, X, Edit2, AlertTriangle } from 'lucide-react';

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
    <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between p-5 border-b border-slate-700 sticky top-0 bg-slate-800 z-10">
        <h3 className="text-white font-semibold">{title}</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </div>
  </div>
);

const QUOTA_TYPES = [
  { type: 'KCET', mode: 'Government' },
  { type: 'COMEDK', mode: 'Government' },
  { type: 'Management', mode: 'Management' },
  { type: 'NRI', mode: 'Management' },
  { type: 'SNQ', mode: 'Government' },
];

export default function SeatMatrix() {
  const [matrices, setMatrices] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [modal, setModal] = useState(null);
  const [filterYear, setFilterYear] = useState('');
  const [loading, setLoading] = useState(true);

  // Form state
  const [form, setForm] = useState({
    program: '', academicYear: '', totalIntake: 0,
    quotas: [], supernumerarySeats: 0,
  });
  const [selectedQuotaTypes, setSelectedQuotaTypes] = useState([]);
  const [quotaSeats, setQuotaSeats] = useState({});

  useEffect(() => { loadData(); }, [filterYear]);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = filterYear ? { academicYear: filterYear } : {};
      const [m, p, y] = await Promise.all([
        api.get('/seat-matrix', { params }),
        api.get('/programs'),
        api.get('/academic-years'),
      ]);
      setMatrices(m.data);
      setPrograms(p.data);
      setAcademicYears(y.data);
    } catch (e) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setForm({ program: '', academicYear: '', totalIntake: 0, quotas: [], supernumerarySeats: 0 });
    setSelectedQuotaTypes([]);
    setQuotaSeats({});
    setModal({ type: 'create' });
  };

  const openEdit = (m) => {
    setForm({ program: m.program?._id, academicYear: m.academicYear?._id, totalIntake: m.totalIntake, supernumerarySeats: m.supernumerarySeats || 0 });
    const types = m.quotas.map(q => q.type);
    const seats = {};
    m.quotas.forEach(q => { seats[q.type] = q.totalSeats; });
    setSelectedQuotaTypes(types);
    setQuotaSeats(seats);
    setModal({ type: 'edit', id: m._id });
  };

  const toggleQuota = (type) => {
    setSelectedQuotaTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const buildQuotas = () => selectedQuotaTypes.map(type => ({
    type,
    totalSeats: parseInt(quotaSeats[type] || 0),
    admissionMode: QUOTA_TYPES.find(q => q.type === type)?.mode || 'Government',
  }));

  const totalQuotaSeats = selectedQuotaTypes.reduce((acc, t) => acc + parseInt(quotaSeats[t] || 0), 0);
  const isValid = form.totalIntake > 0 && totalQuotaSeats <= form.totalIntake && totalQuotaSeats > 0;

  const save = async () => {
    if (!isValid) { toast.error('Quota total must equal intake'); return; }
    try {
      const payload = { ...form, quotas: buildQuotas() };
      if (modal.type === 'edit') await api.put(`/seat-matrix/${modal.id}`, payload);
      else await api.post('/seat-matrix', payload);
      toast.success('Seat matrix saved!');
      setModal(null);
      loadData();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Error saving');
    }
  };

  const formatQuotas = (quotas) => quotas.map(q => (
    <span key={q.type} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium mr-1 ${
      q.type === 'KCET' ? 'bg-violet-500/20 text-violet-300' :
      q.type === 'COMEDK' ? 'bg-cyan-500/20 text-cyan-300' :
      q.type === 'Management' ? 'bg-emerald-500/20 text-emerald-300' :
      'bg-amber-500/20 text-amber-300'
    }`}>
      {q.type}: {q.filledSeats}/{q.totalSeats}
    </span>
  ));

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Seat Matrix</h1>
          <p className="text-slate-400 text-sm">Configure intake and quota-wise seats per program</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition">
          <Plus className="w-4 h-4" /> Configure Seats
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-3">
        <select value={filterYear} onChange={e => setFilterYear(e.target.value)}
          className="bg-slate-800 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-violet-500">
          <option value="">All Academic Years</option>
          {academicYears.map(y => <option key={y._id} value={y._id}>{y.year}{y.isCurrent ? ' (Current)' : ''}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid gap-4">
          {matrices.map(m => {
            const totalFilled = m.quotas.reduce((acc, q) => acc + q.filledSeats, 0);
            const pct = m.totalIntake > 0 ? Math.round((totalFilled / m.totalIntake) * 100) : 0;
            return (
              <div key={m._id} className="bg-slate-800 border border-slate-700 rounded-xl p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-white font-semibold">{m.program?.name}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${m.program?.courseType === 'UG' ? 'bg-violet-500/20 text-violet-300' : 'bg-cyan-500/20 text-cyan-300'}`}>
                        {m.program?.courseType}
                      </span>
                    </div>
                    <p className="text-slate-400 text-sm mt-0.5">{m.academicYear?.year} • {m.program?.code}</p>
                  </div>
                  <button onClick={() => openEdit(m)} className="text-slate-400 hover:text-violet-400 transition">
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Fill bar */}
                <div className="mt-4 mb-3">
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>Fill Rate: {totalFilled} / {m.totalIntake} seats</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-2 bg-slate-700 rounded-full">
                    <div className={`h-2 rounded-full transition-all ${pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>

                {/* Quota breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 mt-3">
                  {m.quotas.map(q => {
                    const qPct = q.totalSeats > 0 ? Math.round((q.filledSeats / q.totalSeats) * 100) : 0;
                    const avail = q.totalSeats - q.filledSeats;
                    return (
                      <div key={q.type} className={`rounded-lg p-3 border ${avail === 0 ? 'border-red-500/30 bg-red-500/10' : 'border-slate-600 bg-slate-700/30'}`}>
                        <p className="text-xs text-slate-400 font-medium">{q.type}</p>
                        <p className="text-white font-bold text-lg">{avail}</p>
                        <p className="text-slate-500 text-xs">of {q.totalSeats} avail.</p>
                        {avail === 0 && <span className="text-xs text-red-400 font-medium">FULL</span>}
                      </div>
                    );
                  })}
                  {m.supernumerarySeats > 0 && (
                    <div className="rounded-lg p-3 border border-amber-500/30 bg-amber-500/10">
                      <p className="text-xs text-amber-400 font-medium">SNQ</p>
                      <p className="text-white font-bold text-lg">{m.supernumerarySeats - m.supernumeraryFilled}</p>
                      <p className="text-slate-500 text-xs">of {m.supernumerarySeats} avail.</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {matrices.length === 0 && (
            <div className="text-center py-16 text-slate-500">
              <Grid3X3Icon /> <p className="mt-2">No seat matrices configured yet</p>
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <Modal title={modal.type === 'edit' ? 'Edit Seat Matrix' : 'Configure Seat Matrix'} onClose={() => setModal(null)}>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Program *</label>
            <select value={form.program} onChange={e => setForm({ ...form, program: e.target.value })}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-500">
              <option value="">Select Program</option>
              {programs.map(p => <option key={p._id} value={p._id}>{p.name} ({p.courseType})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Academic Year *</label>
            <select value={form.academicYear} onChange={e => setForm({ ...form, academicYear: e.target.value })}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-500">
              <option value="">Select Year</option>
              {academicYears.map(y => <option key={y._id} value={y._id}>{y.year}{y.isCurrent ? ' (Current)' : ''}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Total Intake *</label>
            <input type="number" min={0} value={form.totalIntake} onChange={e => setForm({ ...form, totalIntake: +e.target.value })}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-500" />
          </div>

          {/* Quota selection */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">Configure Quotas</label>
            <div className="space-y-2">
              {QUOTA_TYPES.map(({ type, mode }) => (
                <div key={type} className="flex items-center gap-3">
                  <label className="flex items-center gap-2 min-w-36 cursor-pointer">
                    <input type="checkbox" checked={selectedQuotaTypes.includes(type)}
                      onChange={() => toggleQuota(type)} className="accent-violet-600" />
                    <span className="text-sm text-slate-300">{type}</span>
                    <span className="text-xs text-slate-500">({mode})</span>
                  </label>
                  {selectedQuotaTypes.includes(type) && (
                    <input type="number" min={0} placeholder="Seats"
                      value={quotaSeats[type] || ''}
                      onChange={e => setQuotaSeats({ ...quotaSeats, [type]: e.target.value })}
                      className="w-24 px-2 py-1.5 bg-slate-900 border border-slate-600 rounded text-white text-sm focus:outline-none focus:border-violet-500"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Validation */}
          {selectedQuotaTypes.length > 0 && (
            <div className={`flex items-center gap-2 p-3 rounded-lg text-sm ${totalQuotaSeats > form.totalIntake ? 'bg-red-500/10 border border-red-500/30 text-red-400' : totalQuotaSeats === form.totalIntake ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'bg-amber-500/10 border border-amber-500/30 text-amber-400'}`}>
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Quota total: <strong>{totalQuotaSeats}</strong> / Intake: <strong>{form.totalIntake}</strong>
                {totalQuotaSeats > form.totalIntake ? ' — EXCEEDS INTAKE!' : totalQuotaSeats === form.totalIntake ? ' — Perfect match ✓' : ` — ${form.totalIntake - totalQuotaSeats} unallocated`}
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Supernumerary Seats</label>
            <input type="number" min={0} value={form.supernumerarySeats}
              onChange={e => setForm({ ...form, supernumerarySeats: +e.target.value })}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-500" />
          </div>

          <div className="flex gap-2 pt-2">
            <button onClick={() => setModal(null)} className="flex-1 py-2 border border-slate-600 text-slate-300 rounded-lg text-sm hover:bg-slate-700 transition">Cancel</button>
            <button onClick={save} disabled={!isValid} className="flex-1 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition disabled:opacity-40">Save Matrix</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Grid3X3Icon() {
  return <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 mx-auto mb-2 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h6v6H3V3zm6 0h6v6H9V3zm6 0h6v6h-6V3zM3 9h6v6H3V9zm6 0h6v6H9V9zm6 0h6v6h-6V9zM3 15h6v6H3v-6zm6 0h6v6H9v-6zm6 0h6v6h-6v-6z" /></svg>;
}
