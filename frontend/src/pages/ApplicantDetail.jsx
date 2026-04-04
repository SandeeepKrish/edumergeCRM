import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { ArrowLeft, CheckCircle, Clock, AlertCircle, DollarSign, GraduationCap, FileText, User, Edit2, Save, X } from 'lucide-react';

const DOC_STATUS_COLORS = {
  Pending: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  Submitted: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  Verified: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
};

export default function ApplicantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [applicant, setApplicant] = useState(null);
  const [admission, setAdmission] = useState(null);
  const [seatMatrices, setSeatMatrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [allocating, setAllocating] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [selectedMatrix, setSelectedMatrix] = useState('');
  const [selectedQuota, setSelectedQuota] = useState('');
  const [availabilityInfo, setAvailabilityInfo] = useState(null);
  const [editingAcademic, setEditingAcademic] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [programs, setPrograms] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);

  useEffect(() => { loadData(); }, [id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [appRes, progRes, yearRes] = await Promise.all([
        api.get(`/applicants/${id}`),
        api.get('/programs'),
        api.get('/academic-years'),
      ]);
      setApplicant(appRes.data);
      setPrograms(progRes.data);
      setAcademicYears(yearRes.data);
      // Pre-fill edit form
      setEditForm({
        program: appRes.data.program?._id || appRes.data.program || '',
        academicYear: appRes.data.academicYear?._id || appRes.data.academicYear || '',
        quotaType: appRes.data.quotaType || '',
        entryType: appRes.data.entryType || 'Regular',
      });

      // Find admission for this applicant
      const admData = await api.get('/admissions').then(r => r.data.find(a =>
        (a.applicant?._id || a.applicant) === id
      )).catch(() => null);
      setAdmission(admData || null);

      // Load seat matrices — filter by program if available, otherwise load all
      const programId = appRes.data.program?._id || appRes.data.program;
      const matrixParams = programId ? { program: programId } : {};
      const mRes = await api.get('/seat-matrix', { params: matrixParams });
      setSeatMatrices(mRes.data);
    } catch (e) {
      toast.error('Failed to load applicant');
    } finally {
      setLoading(false);
    }
  };

  const updateDocument = async (docIndex, newStatus) => {
    const updated = applicant.documents.map((d, i) =>
      i === docIndex ? { ...d, status: newStatus } : d
    );
    try {
      await api.patch(`/applicants/${id}/documents`, { documents: updated });
      setApplicant({ ...applicant, documents: updated });
      toast.success('Document status updated');
    } catch (e) {
      toast.error('Failed to update document');
    }
  };

  const checkAvailability = async (matrixId) => {
    setSelectedMatrix(matrixId);
    setAvailabilityInfo(null);
    if (!matrixId) return;
    // Find the selected matrix's quotas to set default quota
    const matrix = seatMatrices.find(m => m._id === matrixId);
    if (matrix) {
      // Default: use applicant's quota if available in matrix, else first available quota
      const hasApplicantQuota = matrix.quotas.some(q => q.type === applicant.quotaType);
      setSelectedQuota(hasApplicantQuota ? applicant.quotaType : (matrix.quotas[0]?.type || ''));
    }
  };

  const allocateSeat = async () => {
    if (!selectedMatrix) { toast.error('Select a seat matrix'); return; }
    if (!selectedQuota) { toast.error('Select a quota type'); return; }
    setAllocating(true);
    try {
      const { data } = await api.post('/admissions/allocate', {
        applicantId: id,
        seatMatrixId: selectedMatrix,
        quotaType: selectedQuota,
        admissionMode: ['KCET', 'COMEDK', 'SNQ'].includes(selectedQuota) ? 'Government' : 'Management',
      });
      toast.success(`Seat allocated! ${data.remainingSeats} seats remaining in ${selectedQuota}`);
      loadData();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Seat allocation failed');
    } finally {
      setAllocating(false);
    }
  };

  const saveAcademicDetails = async () => {
    try {
      const updated = await api.put(`/applicants/${id}`, editForm);
      toast.success('Academic details updated!');
      setEditingAcademic(false);
      // Reload everything so seat matrices update too
      loadData();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to update');
    }
  };

  const updateFee = async (status) => {
    try {
      await api.patch(`/admissions/${admission._id}/fee`, { feeStatus: status });
      toast.success('Fee status updated');
      loadData();
    } catch (e) {
      toast.error('Failed to update fee');
    }
  };

  const confirmAdmission = async () => {
    setConfirming(true);
    try {
      const { data } = await api.post(`/admissions/${admission._id}/confirm`);
      toast.success(`Admission confirmed! Number: ${data.admission.admissionNumber}`);
      loadData();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Confirmation failed');
    } finally {
      setConfirming(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!applicant) return <div className="text-slate-400">Applicant not found</div>;

  return (
    <div className="max-w-5xl space-y-5">
      {/* Back + Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/applicants')} className="text-slate-400 hover:text-white transition">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white">{applicant.firstName} {applicant.lastName}</h1>
          <p className="text-slate-400 text-sm">{applicant.email} · {applicant.phone}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          applicant.status === 'Confirmed' ? 'bg-emerald-500/20 text-emerald-300' :
          applicant.status === 'Seat Allocated' ? 'bg-cyan-500/20 text-cyan-300' :
          applicant.status === 'Applied' ? 'bg-slate-500/20 text-slate-300' :
          'bg-amber-500/20 text-amber-300'
        }`}>{applicant.status}</span>
      </div>

      {/* Admission Number Banner */}
      {admission?.admissionNumber && (
        <div className="bg-gradient-to-r from-emerald-900/40 to-teal-900/40 border border-emerald-500/30 rounded-xl p-4 flex items-center gap-3">
          <GraduationCap className="w-6 h-6 text-emerald-400 shrink-0" />
          <div>
            <p className="text-slate-400 text-xs">Admission Number</p>
            <p className="text-emerald-400 font-bold text-lg tracking-wider">{admission.admissionNumber}</p>
          </div>
          <div className="ml-auto px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-medium">
            CONFIRMED
          </div>
        </div>
      )}

      {/* Warning: Missing program or academic year */}
      {(!applicant.program || !applicant.academicYear) && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-amber-300 font-medium text-sm">Incomplete Applicant Profile</p>
            <p className="text-amber-400/70 text-xs mt-1">
              This applicant is missing {!applicant.program ? 'a Program' : ''}{!applicant.program && !applicant.academicYear ? ' and ' : ''}{!applicant.academicYear ? 'an Academic Year' : ''}.
              All available seat matrices are shown. Please select one with <strong>{applicant.quotaType}</strong> quota seats available.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Details */}
        <div className="lg:col-span-2 space-y-4">
          {/* Personal Info */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
            <h2 className="text-white font-semibold mb-3 flex items-center gap-2"><User className="w-4 h-4 text-violet-400" /> Personal Details</h2>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {[
                ['DOB', applicant.dateOfBirth?.split('T')[0]],
                ['Gender', applicant.gender],
                ['Category', applicant.category],
                ['Nationality', applicant.nationality],
                ['Aadhar', applicant.aadharNumber || '—'],
              ].map(([k, v]) => (
                <div key={k}>
                  <span className="text-slate-400">{k}: </span>
                  <span className="text-white">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Academic Info - Editable for Applied status */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-white font-semibold flex items-center gap-2"><FileText className="w-4 h-4 text-cyan-400" /> Academic Details</h2>
              {!['Confirmed', 'Cancelled', 'Rejected'].includes(applicant.status) && !editingAcademic && (
                <button onClick={() => setEditingAcademic(true)}
                  className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 border border-violet-500/30 px-2 py-1 rounded-lg transition">
                  <Edit2 className="w-3 h-3" /> Edit
                </button>
              )}
            </div>

            {editingAcademic ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Program *</label>
                    <select value={editForm.program} onChange={e => setEditForm({...editForm, program: e.target.value})}
                      className="w-full px-2 py-1.5 bg-slate-900 border border-slate-600 rounded-lg text-white text-xs focus:outline-none focus:border-violet-500">
                      <option value="">Select Program</option>
                      {programs.map(p => <option key={p._id} value={p._id}>{p.name} ({p.courseType})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Academic Year *</label>
                    <select value={editForm.academicYear} onChange={e => setEditForm({...editForm, academicYear: e.target.value})}
                      className="w-full px-2 py-1.5 bg-slate-900 border border-slate-600 rounded-lg text-white text-xs focus:outline-none focus:border-violet-500">
                      <option value="">Select Year</option>
                      {academicYears.map(y => <option key={y._id} value={y._id}>{y.year}{y.isCurrent ? ' (Current)' : ''}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Quota Type {applicant.status === 'Seat Allocated' ? <span className="text-amber-400">(locked after allocation)</span> : '*'}
                    </label>
                    <select value={editForm.quotaType} onChange={e => setEditForm({...editForm, quotaType: e.target.value})}
                      disabled={applicant.status === 'Seat Allocated'}
                      className="w-full px-2 py-1.5 bg-slate-900 border border-slate-600 rounded-lg text-white text-xs focus:outline-none focus:border-violet-500 disabled:opacity-50 disabled:cursor-not-allowed">
                      <option value="">Select Quota</option>
                      {['KCET', 'COMEDK', 'Management', 'NRI', 'SNQ'].map(q => <option key={q} value={q}>{q}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Entry Type</label>
                    <select value={editForm.entryType} onChange={e => setEditForm({...editForm, entryType: e.target.value})}
                      className="w-full px-2 py-1.5 bg-slate-900 border border-slate-600 rounded-lg text-white text-xs focus:outline-none focus:border-violet-500">
                      <option value="Regular">Regular</option>
                      <option value="Lateral">Lateral</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-2 pt-1">
                  <button onClick={() => setEditingAcademic(false)}
                    className="flex-1 py-1.5 border border-slate-600 text-slate-400 rounded-lg text-xs hover:bg-slate-700 transition flex items-center justify-center gap-1">
                    <X className="w-3 h-3" /> Cancel
                  </button>
                  <button onClick={saveAcademicDetails}
                    className="flex-1 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-xs font-medium transition flex items-center justify-center gap-1">
                    <Save className="w-3 h-3" /> Save Changes
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                {[
                  ['Qualifying Exam', applicant.qualifyingExam],
                  ['Marks', `${applicant.qualifyingMarks}%`],
                  ['Board', applicant.qualifyingBoard || '—'],
                  ['Year', applicant.qualifyingYear || '—'],
                  ['Program', applicant.program?.name || <span className="text-amber-400 text-xs">Not set</span>],
                  ['Course Type', applicant.program?.courseType || '—'],
                  ['Entry Type', applicant.entryType],
                  ['Quota', applicant.quotaType],
                  ['Allotment No.', applicant.allotmentNumber || '—'],
                  ['Academic Year', applicant.academicYear?.year || <span className="text-amber-400 text-xs">Not set</span>],
                ].map(([k, v]) => (
                  <div key={k}>
                    <span className="text-slate-400">{k}: </span>
                    <span className="text-white">{v}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Documents */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
            <h2 className="text-white font-semibold mb-3 flex items-center gap-2"><FileText className="w-4 h-4 text-amber-400" /> Document Checklist</h2>
            <div className="space-y-2">
              {applicant.documents?.map((doc, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-slate-700 last:border-0">
                  <span className="text-slate-300 text-sm">{doc.name}</span>
                  <select
                    value={doc.status}
                    onChange={e => updateDocument(i, e.target.value)}
                    className={`text-xs px-2 py-1 rounded-full border font-medium bg-transparent focus:outline-none cursor-pointer ${DOC_STATUS_COLORS[doc.status]}`}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Submitted">Submitted</option>
                    <option value="Verified">Verified</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="space-y-4">
          {/* Seat Allocation */}
          {!admission && applicant.status !== 'Confirmed' && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h2 className="text-white font-semibold mb-3">Seat Allocation</h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Select Seat Matrix</label>
                  <select value={selectedMatrix} onChange={e => checkAvailability(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-500">
                    <option value="">Select Matrix</option>
                    {seatMatrices.map(m => (
                      <option key={m._id} value={m._id}>
                        {m.program?.name ? `${m.program.name} · ` : ''}{m.academicYear?.year}
                        {m.quotas.find(q => q.type === applicant.quotaType)
                          ? ` (${m.quotas.find(q => q.type === applicant.quotaType).totalSeats - m.quotas.find(q => q.type === applicant.quotaType).filledSeats} ${applicant.quotaType} left)`
                          : ' ⚠ No matching quota'}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quota override — shown after matrix is selected */}
                {selectedMatrix && (() => {
                  const matrix = seatMatrices.find(m => m._id === selectedMatrix);
                  return matrix ? (
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Quota Type <span className="text-slate-500">(auto-selected, can change)</span></label>
                      <select value={selectedQuota} onChange={e => setSelectedQuota(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-500">
                        <option value="">Select Quota</option>
                        {matrix.quotas.map(q => {
                          const avail = q.totalSeats - q.filledSeats;
                          return (
                            <option key={q.type} value={q.type} disabled={avail <= 0}>
                              {q.type} — {avail > 0 ? `${avail} seats available` : 'FULL'}
                            </option>
                          );
                        })}
                      </select>
                      {applicant.quotaType && !matrix.quotas.find(q => q.type === applicant.quotaType) && (
                        <p className="text-amber-400 text-xs mt-1">⚠ Applicant's quota ({applicant.quotaType}) not in this matrix. Select an available quota above.</p>
                      )}
                    </div>
                  ) : null;
                })()}

                {availabilityInfo && (
                  <div className={`p-3 rounded-lg text-sm ${availabilityInfo.isAvailable ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border border-red-500/30 text-red-400'}`}>
                    <p className="font-medium">{availabilityInfo.quotaType} Quota</p>
                    <p>{availabilityInfo.available} of {availabilityInfo.totalSeats} seats available</p>
                    {!availabilityInfo.isAvailable && <p className="font-bold mt-1">⚠ QUOTA FULL — Cannot allocate</p>}
                  </div>
                )}

                <button
                  onClick={allocateSeat}
                  disabled={allocating || !selectedMatrix || (availabilityInfo && !availabilityInfo.isAvailable)}
                  className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition disabled:opacity-40"
                >
                  {allocating ? 'Allocating...' : 'Allocate Seat'}
                </button>
              </div>
            </div>
          )}

          {/* Fee & Confirmation */}
          {admission && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4">
              <h2 className="text-white font-semibold">Admission Status</h2>

              {/* Allocation */}
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span className="text-slate-300 text-sm">Seat Allocated</span>
                <span className="ml-auto text-xs text-slate-500 font-medium uppercase">{admission.quotaType}</span>
              </div>

              {/* Fee Status */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4 text-amber-400" />
                  <span className="text-slate-300 text-sm">Fee Status:</span>
                  <span className={`font-medium text-sm ${admission.feeStatus === 'Paid' ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {admission.feeStatus}
                  </span>
                </div>
                {admission.status !== 'Confirmed' && (
                  <div className="flex gap-2">
                    <button onClick={() => updateFee('Pending')}
                      className={`flex-1 py-1.5 text-xs rounded-lg border font-medium transition ${admission.feeStatus === 'Pending' ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' : 'border-slate-600 text-slate-400 hover:bg-slate-700'}`}>
                      Pending
                    </button>
                    <button onClick={() => updateFee('Paid')}
                      className={`flex-1 py-1.5 text-xs rounded-lg border font-medium transition ${admission.feeStatus === 'Paid' ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' : 'border-slate-600 text-slate-400 hover:bg-slate-700'}`}>
                      Mark Paid
                    </button>
                  </div>
                )}
              </div>

              {/* Confirm Admission */}
              {admission.status !== 'Confirmed' && (
                <div>
                  {admission.feeStatus !== 'Paid' && (
                    <p className="text-xs text-amber-400 mb-2 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Fee must be paid before confirmation
                    </p>
                  )}
                  <button
                    onClick={confirmAdmission}
                    disabled={confirming || admission.feeStatus !== 'Paid'}
                    className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg text-sm font-medium transition disabled:opacity-40"
                  >
                    {confirming ? 'Confirming...' : 'Confirm Admission'}
                  </button>
                  <p className="text-xs text-slate-500 text-center mt-1">Generates unique admission number</p>
                </div>
              )}

              {admission.status === 'Confirmed' && (
                <div className="text-center py-2">
                  <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto mb-1" />
                  <p className="text-emerald-400 font-medium text-sm">Admission Confirmed</p>
                  <p className="text-slate-500 text-xs mt-0.5">
                    {admission.admissionDate ? new Date(admission.admissionDate).toLocaleDateString('en-IN') : ''}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Admission Number Card */}
          {admission?.admissionMode && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-sm">
              <p className="text-slate-400 text-xs mb-1">Admission Mode</p>
              <p className="text-white font-medium">{admission.admissionMode}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
