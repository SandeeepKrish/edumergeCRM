import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';

const Input = ({ label, required, ...props }) => (
  <div>
    <label className="block text-xs font-medium text-slate-400 mb-1">{label}{required && <span className="text-red-400 ml-0.5">*</span>}</label>
    <input {...props} required={required} className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:border-violet-500 transition" />
  </div>
);

const Select = ({ label, required, children, ...props }) => (
  <div>
    <label className="block text-xs font-medium text-slate-400 mb-1">{label}{required && <span className="text-red-400 ml-0.5">*</span>}</label>
    <select {...props} required={required} className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-500 transition">
      <option value="">Select...</option>
      {children}
    </select>
  </div>
);

export default function ApplicantForm() {
  const navigate = useNavigate();
  const [programs, setPrograms] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '', dateOfBirth: '',
    gender: '', category: '', nationality: 'Indian', aadharNumber: '',
    qualifyingExam: '', qualifyingMarks: '', qualifyingBoard: '', qualifyingYear: new Date().getFullYear() - 1,
    program: '', academicYear: '', entryType: 'Regular', quotaType: '', allotmentNumber: '',
  });

  useEffect(() => {
    api.get('/programs').then(r => setPrograms(r.data));
    api.get('/academic-years').then(r => {
      setAcademicYears(r.data);
      const current = r.data.find(y => y.isCurrent);
      if (current) setForm(f => ({ ...f, academicYear: current._id }));
    });
  }, []);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Explicit validation for required dropdown fields
    if (!form.program) { toast.error('Please select a Program'); return; }
    if (!form.academicYear) { toast.error('Please select an Academic Year'); return; }
    if (!form.gender) { toast.error('Please select Gender'); return; }
    if (!form.category) { toast.error('Please select Category'); return; }
    if (!form.quotaType) { toast.error('Please select Quota Type'); return; }
    if (!form.qualifyingMarks) { toast.error('Please enter Qualifying Marks'); return; }
    setSubmitting(true);
    try {
      const { data } = await api.post('/applicants', form);
      toast.success('Applicant created successfully!');
      navigate(`/applicants/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create applicant');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/applicants')} className="text-slate-400 hover:text-white transition">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white">New Applicant</h1>
          <p className="text-slate-400 text-sm">Fill in the applicant's details</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Details */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4 pb-2 border-b border-slate-700">Personal Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="First Name" required value={form.firstName} onChange={set('firstName')} placeholder="Rahul" />
            <Input label="Last Name" required value={form.lastName} onChange={set('lastName')} placeholder="Sharma" />
            <Input label="Email Address" required type="email" value={form.email} onChange={set('email')} placeholder="rahul@example.com" />
            <Input label="Phone Number" required value={form.phone} onChange={set('phone')} placeholder="+91 9876543210" />
            <Input label="Date of Birth" required type="date" value={form.dateOfBirth} onChange={set('dateOfBirth')} />
            <Select label="Gender" required value={form.gender} onChange={set('gender')}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </Select>
            <Select label="Category" required value={form.category} onChange={set('category')}>
              {['GM', 'SC', 'ST', 'OBC', 'EWS', 'Other'].map(c => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Input label="Nationality" value={form.nationality} onChange={set('nationality')} placeholder="Indian" />
            <Input label="Aadhar Number" value={form.aadharNumber} onChange={set('aadharNumber')} placeholder="XXXX XXXX XXXX" />
          </div>
        </div>

        {/* Academic Details */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4 pb-2 border-b border-slate-700">Academic Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Qualifying Exam" required value={form.qualifyingExam} onChange={set('qualifyingExam')} placeholder="12th / Diploma" />
            <Input label="Marks (%)" required type="number" min={0} max={100} value={form.qualifyingMarks} onChange={set('qualifyingMarks')} placeholder="85.6" />
            <Input label="Board / University" value={form.qualifyingBoard} onChange={set('qualifyingBoard')} placeholder="CBSE / Karnataka Board" />
            <Input label="Year of Passing" type="number" value={form.qualifyingYear} onChange={set('qualifyingYear')} placeholder="2025" />
          </div>
        </div>

        {/* Admission Preferences */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4 pb-2 border-b border-slate-700">Admission Preferences</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Program" required value={form.program} onChange={set('program')}>
              {programs.map(p => <option key={p._id} value={p._id}>{p.name} ({p.courseType})</option>)}
            </Select>
            <Select label="Academic Year" required value={form.academicYear} onChange={set('academicYear')}>
              {academicYears.map(y => <option key={y._id} value={y._id}>{y.year}{y.isCurrent ? ' (Current)' : ''}</option>)}
            </Select>
            <Select label="Entry Type" required value={form.entryType} onChange={set('entryType')}>
              <option value="Regular">Regular</option>
              <option value="Lateral">Lateral</option>
            </Select>
            <Select label="Quota Type" required value={form.quotaType} onChange={set('quotaType')}>
              {['KCET', 'COMEDK', 'Management', 'NRI', 'SNQ'].map(q => <option key={q} value={q}>{q}</option>)}
            </Select>
            {(form.quotaType === 'KCET' || form.quotaType === 'COMEDK') && (
              <Input label="Allotment Number" value={form.allotmentNumber} onChange={set('allotmentNumber')} placeholder="KCET allotment number" />
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('/applicants')}
            className="flex-1 py-2.5 border border-slate-600 text-slate-300 rounded-lg text-sm font-medium hover:bg-slate-700 transition">
            Cancel
          </button>
          <button type="submit" disabled={submitting}
            className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition disabled:opacity-60">
            {submitting ? 'Creating...' : 'Create Applicant'}
          </button>
        </div>
      </form>
    </div>
  );
}
