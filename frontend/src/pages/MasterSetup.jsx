import { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, ChevronDown, ChevronUp, X, Check } from 'lucide-react';

// ── Generic Modal ─────────────────────────────────────────────
const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
    <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl">
      <div className="flex items-center justify-between p-5 border-b border-slate-700">
        <h3 className="text-white font-semibold">{title}</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </div>
  </div>
);

const Input = ({ label, ...props }) => (
  <div>
    <label className="block text-xs font-medium text-slate-400 mb-1">{label}</label>
    <input {...props} className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:border-violet-500 transition" />
  </div>
);

const Select = ({ label, children, ...props }) => (
  <div>
    <label className="block text-xs font-medium text-slate-400 mb-1">{label}</label>
    <select {...props} className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-500 transition">
      <option value="">Select...</option>
      {children}
    </select>
  </div>
);

// ── Section Accordion ─────────────────────────────────────────
const Section = ({ title, subtitle, children, badge }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-700/30 transition">
        <div>
          <h2 className="text-white font-semibold">{title}</h2>
          <p className="text-slate-400 text-xs mt-0.5">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          {badge !== undefined && (
            <span className="bg-violet-500/20 text-violet-300 text-xs px-2 py-0.5 rounded-full font-medium">{badge} records</span>
          )}
          {open ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </div>
      </button>
      {open && <div className="border-t border-slate-700 p-5">{children}</div>}
    </div>
  );
};

// ── Table Row ─────────────────────────────────────────────────
const TRow = ({ cells, onEdit, onDelete }) => (
  <tr className="border-t border-slate-700 hover:bg-slate-700/20 transition">
    {cells.map((c, i) => <td key={i} className="py-3 px-4 text-slate-300 text-sm">{c}</td>)}
    <td className="py-3 px-4">
      <div className="flex gap-2 justify-end">
        <button onClick={onEdit} className="text-slate-400 hover:text-violet-400 transition"><Pencil className="w-3.5 h-3.5" /></button>
        <button onClick={onDelete} className="text-slate-400 hover:text-red-400 transition"><Trash2 className="w-3.5 h-3.5" /></button>
      </div>
    </td>
  </tr>
);

// ══════════════════════════════════════════════════════════════
export default function MasterSetup() {
  const [institutions, setInstitutions] = useState([]);
  const [campuses, setCampuses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [modal, setModal] = useState(null); // { type, data }

  useEffect(() => { loadAll(); }, []);

  const loadAll = () => {
    api.get('/institutions').then(r => setInstitutions(r.data)).catch(() => {});
    api.get('/campuses').then(r => setCampuses(r.data)).catch(() => {});
    api.get('/departments').then(r => setDepartments(r.data)).catch(() => {});
    api.get('/programs').then(r => setPrograms(r.data)).catch(() => {});
    api.get('/academic-years').then(r => setAcademicYears(r.data)).catch(() => {});
  };

  const closeModal = () => setModal(null);

  // ── Institution ──────────────────────────────────────────────
  const [instForm, setInstForm] = useState({ name: '', code: '', address: '', email: '', phone: '' });

  const openInst = (item) => {
    setInstForm(item ? { name: item.name, code: item.code, address: item.address || '', email: item.email || '', phone: item.phone || '' } : { name: '', code: '', address: '', email: '', phone: '' });
    setModal({ type: 'institution', id: item?._id });
  };

  const saveInst = async () => {
    try {
      if (modal.id) await api.put(`/institutions/${modal.id}`, instForm);
      else await api.post('/institutions', instForm);
      toast.success('Institution saved'); loadAll(); closeModal();
    } catch (e) { toast.error(e.response?.data?.message || 'Error'); }
  };

  const deleteInst = async (id) => {
    if (!confirm('Deactivate this institution?')) return;
    await api.delete(`/institutions/${id}`); toast.success('Deactivated'); loadAll();
  };

  // ── Campus ───────────────────────────────────────────────────
  const [campusForm, setCampusForm] = useState({ name: '', code: '', institution: '', address: '' });

  const openCampus = (item) => {
    setCampusForm(item ? { name: item.name, code: item.code, institution: item.institution?._id || '', address: item.address || '' } : { name: '', code: '', institution: '', address: '' });
    setModal({ type: 'campus', id: item?._id });
  };

  const saveCampus = async () => {
    try {
      if (modal.id) await api.put(`/campuses/${modal.id}`, campusForm);
      else await api.post('/campuses', campusForm);
      toast.success('Campus saved'); loadAll(); closeModal();
    } catch (e) { toast.error(e.response?.data?.message || 'Error'); }
  };

  const deleteCampus = async (id) => {
    if (!confirm('Deactivate this campus?')) return;
    await api.delete(`/campuses/${id}`); toast.success('Deactivated'); loadAll();
  };

  // ── Department ───────────────────────────────────────────────
  const [deptForm, setDeptForm] = useState({ name: '', code: '', campus: '', institution: '' });

  const openDept = (item) => {
    setDeptForm(item ? { name: item.name, code: item.code, campus: item.campus?._id || '', institution: item.institution?._id || '' } : { name: '', code: '', campus: '', institution: '' });
    setModal({ type: 'department', id: item?._id });
  };

  const saveDept = async () => {
    try {
      if (modal.id) await api.put(`/departments/${modal.id}`, deptForm);
      else await api.post('/departments', deptForm);
      toast.success('Department saved'); loadAll(); closeModal();
    } catch (e) { toast.error(e.response?.data?.message || 'Error'); }
  };

  const deleteDept = async (id) => {
    if (!confirm('Deactivate?')) return;
    await api.delete(`/departments/${id}`); loadAll();
  };

  // ── Program ──────────────────────────────────────────────────
  const [progForm, setProgForm] = useState({ name: '', code: '', department: '', campus: '', institution: '', courseType: '', entryType: 'Regular', duration: 4 });

  const openProg = (item) => {
    setProgForm(item ? { name: item.name, code: item.code, department: item.department?._id || '', campus: item.campus?._id || '', institution: item.institution?._id || '', courseType: item.courseType || '', entryType: item.entryType || 'Regular', duration: item.duration || 4 } : { name: '', code: '', department: '', campus: '', institution: '', courseType: '', entryType: 'Regular', duration: 4 });
    setModal({ type: 'program', id: item?._id });
  };

  const saveProg = async () => {
    try {
      if (modal.id) await api.put(`/programs/${modal.id}`, progForm);
      else await api.post('/programs', progForm);
      toast.success('Program saved'); loadAll(); closeModal();
    } catch (e) { toast.error(e.response?.data?.message || 'Error'); }
  };

  const deleteProg = async (id) => {
    if (!confirm('Deactivate?')) return;
    await api.delete(`/programs/${id}`); loadAll();
  };

  // ── Academic Year ────────────────────────────────────────────
  const [yearForm, setYearForm] = useState({ year: '', startDate: '', endDate: '', isActive: true, isCurrent: false });

  const openYear = (item) => {
    setYearForm(item ? { year: item.year, startDate: item.startDate?.split('T')[0] || '', endDate: item.endDate?.split('T')[0] || '', isActive: item.isActive, isCurrent: item.isCurrent } : { year: '', startDate: '', endDate: '', isActive: true, isCurrent: false });
    setModal({ type: 'year', id: item?._id });
  };

  const saveYear = async () => {
    try {
      if (modal.id) await api.put(`/academic-years/${modal.id}`, yearForm);
      else await api.post('/academic-years', yearForm);
      toast.success('Academic year saved'); loadAll(); closeModal();
    } catch (e) { toast.error(e.response?.data?.message || 'Error'); }
  };

  return (
    <div className="space-y-4 max-w-5xl">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-bold text-white">Master Setup</h1>
          <p className="text-slate-400 text-sm">Configure institution hierarchy and academic settings</p>
        </div>
      </div>

      {/* Institution */}
      <Section title="Institutions" subtitle="Manage college/university entities" badge={institutions.length}>
        <div className="flex justify-end mb-3">
          <button onClick={() => openInst(null)} className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition">
            <Plus className="w-3.5 h-3.5" /> Add Institution
          </button>
        </div>
        <table className="w-full">
          <thead><tr className="text-slate-400 text-xs">
            <th className="text-left px-4 pb-2">Name</th><th className="text-left px-4 pb-2">Code</th>
            <th className="text-left px-4 pb-2">Email</th><th className="text-left px-4 pb-2">Phone</th><th className="px-4 pb-2" />
          </tr></thead>
          <tbody>
            {institutions.map(i => <TRow key={i._id} cells={[i.name, i.code, i.email || '—', i.phone || '—']} onEdit={() => openInst(i)} onDelete={() => deleteInst(i._id)} />)}
          </tbody>
        </table>
        {institutions.length === 0 && <p className="text-center text-slate-500 py-4 text-sm">No institutions yet</p>}
      </Section>

      {/* Campus */}
      <Section title="Campuses" subtitle="Campus locations under institutions" badge={campuses.length}>
        <div className="flex justify-end mb-3">
          <button onClick={() => openCampus(null)} className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition">
            <Plus className="w-3.5 h-3.5" /> Add Campus
          </button>
        </div>
        <table className="w-full">
          <thead><tr className="text-slate-400 text-xs">
            <th className="text-left px-4 pb-2">Name</th><th className="text-left px-4 pb-2">Code</th>
            <th className="text-left px-4 pb-2">Institution</th><th className="px-4 pb-2" />
          </tr></thead>
          <tbody>
            {campuses.map(c => <TRow key={c._id} cells={[c.name, c.code, c.institution?.name || '—']} onEdit={() => openCampus(c)} onDelete={() => deleteCampus(c._id)} />)}
          </tbody>
        </table>
        {campuses.length === 0 && <p className="text-center text-slate-500 py-4 text-sm">No campuses yet</p>}
      </Section>

      {/* Department */}
      <Section title="Departments" subtitle="Academic departments" badge={departments.length}>
        <div className="flex justify-end mb-3">
          <button onClick={() => openDept(null)} className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition">
            <Plus className="w-3.5 h-3.5" /> Add Department
          </button>
        </div>
        <table className="w-full">
          <thead><tr className="text-slate-400 text-xs">
            <th className="text-left px-4 pb-2">Name</th><th className="text-left px-4 pb-2">Code</th>
            <th className="text-left px-4 pb-2">Campus</th><th className="text-left px-4 pb-2">Institution</th><th className="px-4 pb-2" />
          </tr></thead>
          <tbody>
            {departments.map(d => <TRow key={d._id} cells={[d.name, d.code, d.campus?.name || '—', d.institution?.name || '—']} onEdit={() => openDept(d)} onDelete={() => deleteDept(d._id)} />)}
          </tbody>
        </table>
        {departments.length === 0 && <p className="text-center text-slate-500 py-4 text-sm">No departments yet</p>}
      </Section>

      {/* Program */}
      <Section title="Programs / Branches" subtitle="Degree programs (UG/PG)" badge={programs.length}>
        <div className="flex justify-end mb-3">
          <button onClick={() => openProg(null)} className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition">
            <Plus className="w-3.5 h-3.5" /> Add Program
          </button>
        </div>
        <table className="w-full">
          <thead><tr className="text-slate-400 text-xs">
            <th className="text-left px-4 pb-2">Name</th><th className="text-left px-4 pb-2">Code</th>
            <th className="text-left px-4 pb-2">Type</th><th className="text-left px-4 pb-2">Entry</th><th className="text-left px-4 pb-2">Duration</th><th className="px-4 pb-2" />
          </tr></thead>
          <tbody>
            {programs.map(p => <TRow key={p._id} cells={[p.name, p.code, p.courseType, p.entryType, `${p.duration} yr`]} onEdit={() => openProg(p)} onDelete={() => deleteProg(p._id)} />)}
          </tbody>
        </table>
        {programs.length === 0 && <p className="text-center text-slate-500 py-4 text-sm">No programs yet</p>}
      </Section>

      {/* Academic Year */}
      <Section title="Academic Years" subtitle="Admission year configuration" badge={academicYears.length}>
        <div className="flex justify-end mb-3">
          <button onClick={() => openYear(null)} className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition">
            <Plus className="w-3.5 h-3.5" /> Add Year
          </button>
        </div>
        <table className="w-full">
          <thead><tr className="text-slate-400 text-xs">
            <th className="text-left px-4 pb-2">Year</th><th className="text-left px-4 pb-2">Start</th>
            <th className="text-left px-4 pb-2">End</th><th className="text-left px-4 pb-2">Current</th><th className="px-4 pb-2" />
          </tr></thead>
          <tbody>
            {academicYears.map(y => <TRow key={y._id} cells={[y.year, y.startDate?.split('T')[0] || '—', y.endDate?.split('T')[0] || '—', y.isCurrent ? '✓ Current' : '—']} onEdit={() => openYear(y)} onDelete={() => {}} />)}
          </tbody>
        </table>
        {academicYears.length === 0 && <p className="text-center text-slate-500 py-4 text-sm">No academic years yet</p>}
      </Section>

      {/* ── MODALS ────────────────────────────────────────────── */}
      {modal?.type === 'institution' && (
        <Modal title={modal.id ? 'Edit Institution' : 'Add Institution'} onClose={closeModal}>
          <Input label="Institution Name *" value={instForm.name} onChange={e => setInstForm({ ...instForm, name: e.target.value })} placeholder="REVA University" />
          <Input label="Short Code *" value={instForm.code} onChange={e => setInstForm({ ...instForm, code: e.target.value })} placeholder="REVA" />
          <Input label="Address" value={instForm.address} onChange={e => setInstForm({ ...instForm, address: e.target.value })} placeholder="City, State" />
          <Input label="Email" type="email" value={instForm.email} onChange={e => setInstForm({ ...instForm, email: e.target.value })} placeholder="info@college.edu" />
          <Input label="Phone" value={instForm.phone} onChange={e => setInstForm({ ...instForm, phone: e.target.value })} placeholder="080-XXXXXXXX" />
          <div className="flex gap-2 pt-2">
            <button onClick={closeModal} className="flex-1 py-2 border border-slate-600 text-slate-300 rounded-lg text-sm hover:bg-slate-700 transition">Cancel</button>
            <button onClick={saveInst} className="flex-1 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition">Save</button>
          </div>
        </Modal>
      )}

      {modal?.type === 'campus' && (
        <Modal title={modal.id ? 'Edit Campus' : 'Add Campus'} onClose={closeModal}>
          <Input label="Campus Name *" value={campusForm.name} onChange={e => setCampusForm({ ...campusForm, name: e.target.value })} placeholder="Main Campus" />
          <Input label="Short Code *" value={campusForm.code} onChange={e => setCampusForm({ ...campusForm, code: e.target.value })} placeholder="MC" />
          <Select label="Institution *" value={campusForm.institution} onChange={e => setCampusForm({ ...campusForm, institution: e.target.value })}>
            {institutions.map(i => <option key={i._id} value={i._id}>{i.name}</option>)}
          </Select>
          <Input label="Address" value={campusForm.address} onChange={e => setCampusForm({ ...campusForm, address: e.target.value })} placeholder="City" />
          <div className="flex gap-2 pt-2">
            <button onClick={closeModal} className="flex-1 py-2 border border-slate-600 text-slate-300 rounded-lg text-sm hover:bg-slate-700 transition">Cancel</button>
            <button onClick={saveCampus} className="flex-1 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition">Save</button>
          </div>
        </Modal>
      )}

      {modal?.type === 'department' && (
        <Modal title={modal.id ? 'Edit Department' : 'Add Department'} onClose={closeModal}>
          <Input label="Department Name *" value={deptForm.name} onChange={e => setDeptForm({ ...deptForm, name: e.target.value })} placeholder="Computer Science" />
          <Input label="Short Code *" value={deptForm.code} onChange={e => setDeptForm({ ...deptForm, code: e.target.value })} placeholder="CS" />
          <Select label="Institution *" value={deptForm.institution} onChange={e => setDeptForm({ ...deptForm, institution: e.target.value })}>
            {institutions.map(i => <option key={i._id} value={i._id}>{i.name}</option>)}
          </Select>
          <Select label="Campus *" value={deptForm.campus} onChange={e => setDeptForm({ ...deptForm, campus: e.target.value })}>
            {campuses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </Select>
          <div className="flex gap-2 pt-2">
            <button onClick={closeModal} className="flex-1 py-2 border border-slate-600 text-slate-300 rounded-lg text-sm hover:bg-slate-700 transition">Cancel</button>
            <button onClick={saveDept} className="flex-1 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition">Save</button>
          </div>
        </Modal>
      )}

      {modal?.type === 'program' && (
        <Modal title={modal.id ? 'Edit Program' : 'Add Program'} onClose={closeModal}>
          <Input label="Program Name *" value={progForm.name} onChange={e => setProgForm({ ...progForm, name: e.target.value })} placeholder="Computer Science & Engineering" />
          <Input label="Short Code *" value={progForm.code} onChange={e => setProgForm({ ...progForm, code: e.target.value })} placeholder="CSE" />
          <Select label="Institution *" value={progForm.institution} onChange={e => setProgForm({ ...progForm, institution: e.target.value })}>
            {institutions.map(i => <option key={i._id} value={i._id}>{i.name}</option>)}
          </Select>
          <Select label="Campus *" value={progForm.campus} onChange={e => setProgForm({ ...progForm, campus: e.target.value })}>
            {campuses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </Select>
          <Select label="Department *" value={progForm.department} onChange={e => setProgForm({ ...progForm, department: e.target.value })}>
            {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Select label="Course Type *" value={progForm.courseType} onChange={e => setProgForm({ ...progForm, courseType: e.target.value })}>
              <option value="UG">UG</option><option value="PG">PG</option>
            </Select>
            <Select label="Entry Type *" value={progForm.entryType} onChange={e => setProgForm({ ...progForm, entryType: e.target.value })}>
              <option value="Regular">Regular</option><option value="Lateral">Lateral</option>
            </Select>
          </div>
          <Input label="Duration (years)" type="number" value={progForm.duration} onChange={e => setProgForm({ ...progForm, duration: +e.target.value })} />
          <div className="flex gap-2 pt-2">
            <button onClick={closeModal} className="flex-1 py-2 border border-slate-600 text-slate-300 rounded-lg text-sm hover:bg-slate-700 transition">Cancel</button>
            <button onClick={saveProg} className="flex-1 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition">Save</button>
          </div>
        </Modal>
      )}

      {modal?.type === 'year' && (
        <Modal title={modal.id ? 'Edit Academic Year' : 'Add Academic Year'} onClose={closeModal}>
          <Input label="Year *" value={yearForm.year} onChange={e => setYearForm({ ...yearForm, year: e.target.value })} placeholder="2026-27" />
          <Input label="Start Date" type="date" value={yearForm.startDate} onChange={e => setYearForm({ ...yearForm, startDate: e.target.value })} />
          <Input label="End Date" type="date" value={yearForm.endDate} onChange={e => setYearForm({ ...yearForm, endDate: e.target.value })} />
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={yearForm.isCurrent} onChange={e => setYearForm({ ...yearForm, isCurrent: e.target.checked })} className="accent-violet-600" />
            <span className="text-sm text-slate-300">Set as current year</span>
          </label>
          <div className="flex gap-2 pt-2">
            <button onClick={closeModal} className="flex-1 py-2 border border-slate-600 text-slate-300 rounded-lg text-sm hover:bg-slate-700 transition">Cancel</button>
            <button onClick={saveYear} className="flex-1 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition">Save</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
