const Admission = require('../models/Admission');
const Applicant = require('../models/Applicant');
const SeatMatrix = require('../models/SeatMatrix');
const Program = require('../models/Program');
const Institution = require('../models/Institution');
const AcademicYear = require('../models/AcademicYear');

// Generate Admission Number: INST/2026/UG/CSE/KCET/0001
const generateAdmissionNumber = async (program, academicYear, quotaType) => {
  // Safe fallbacks when program or institution is missing
  let instCode = 'INST';
  let courseType = 'GEN';
  let programCode = 'NA';

  if (program) {
    try {
      const inst = await Institution.findById(program.institution);
      if (inst) instCode = inst.code;
    } catch (e) { /* use fallback */ }
    courseType = program.courseType || 'GEN';
    programCode = program.code || 'NA';
  }

  // Safe fallback for academicYear
  const year = academicYear?.year ? academicYear.year.split('-')[0] : new Date().getFullYear().toString();

  // Count existing confirmed admissions for sequence
  const countQuery = { admissionNumber: { $exists: true, $ne: null } };
  if (program) countQuery.program = program._id;
  const count = await Admission.countDocuments(countQuery);
  const seq = String(count + 1).padStart(4, '0');
  return `${instCode}/${year}/${courseType}/${programCode}/${quotaType}/${seq}`;
};

// @desc    Allocate seat to applicant
// @route   POST /api/admissions/allocate
const allocateSeat = async (req, res) => {
  try {
    const { applicantId, seatMatrixId, quotaType, admissionMode } = req.body;

    // Check applicant exists and not already admitted
    const applicant = await Applicant.findById(applicantId);
    if (!applicant) return res.status(404).json({ message: 'Applicant not found' });
    if (['Seat Allocated', 'Confirmed'].includes(applicant.status)) {
      return res.status(400).json({ message: 'Applicant already has a seat allocated' });
    }

    // Check existing admission
    const existingAdm = await Admission.findOne({ applicant: applicantId });
    if (existingAdm) return res.status(400).json({ message: 'Admission record already exists for this applicant' });

    // Get seat matrix
    const matrix = await SeatMatrix.findById(seatMatrixId);
    if (!matrix) return res.status(404).json({ message: 'Seat matrix not found' });

    // Find quota
    const quotaIndex = matrix.quotas.findIndex(q => q.type === quotaType);
    if (quotaIndex === -1) return res.status(400).json({ message: 'Quota type not found in seat matrix' });

    const quota = matrix.quotas[quotaIndex];
    const available = quota.totalSeats - quota.filledSeats;

    // CRITICAL: Block if quota full
    if (available <= 0) {
      return res.status(400).json({
        message: `No seats available in ${quotaType} quota. All ${quota.totalSeats} seats are filled.`,
        quotaFull: true,
      });
    }

    // Allocate seat - increment filled count
    matrix.quotas[quotaIndex].filledSeats += 1;
    await matrix.save();

    // Update applicant status and insure program/academicYear are set
    applicant.status = 'Seat Allocated';
    if (!applicant.program) applicant.program = matrix.program;
    if (!applicant.academicYear) applicant.academicYear = matrix.academicYear;
    await applicant.save();

    // Create admission record — use seatMatrix fields as fallback if applicant's are missing
    const admission = await Admission.create({
      applicant: applicantId,
      program: applicant.program || matrix.program,
      academicYear: applicant.academicYear || matrix.academicYear,
      seatMatrix: seatMatrixId,
      quotaType,
      admissionMode,
      seatAllocated: true,
      allocationDate: new Date(),
      allocatedBy: req.user._id,
    });

    await admission.populate([
      { path: 'applicant', select: 'firstName lastName email phone category' },
      { path: 'program', select: 'name code courseType' },
      { path: 'academicYear', select: 'year' },
    ]);

    res.status(201).json({
      message: 'Seat allocated successfully',
      admission,
      remainingSeats: available - 1,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Confirm admission (fee must be paid)
// @route   POST /api/admissions/:id/confirm
const confirmAdmission = async (req, res) => {
  try {
    const admission = await Admission.findById(req.params.id)
      .populate({ path: 'program', populate: { path: 'institution', select: 'code' } })
      .populate('academicYear');

    if (!admission) return res.status(404).json({ message: 'Admission not found' });
    if (admission.status === 'Confirmed') return res.status(400).json({ message: 'Admission already confirmed' });
    if (admission.feeStatus !== 'Paid') {
      return res.status(400).json({ message: 'Admission cannot be confirmed until fee is paid' });
    }

    // Generate unique admission number
    const admNumber = await generateAdmissionNumber(admission.program, admission.academicYear, admission.quotaType);
    admission.admissionNumber = admNumber;
    admission.admissionDate = new Date();
    admission.status = 'Confirmed';
    admission.confirmedBy = req.user._id;
    await admission.save();

    // Update applicant status and ensure program/academicYear are set correctly from admission
    const applicant = await Applicant.findById(admission.applicant?._id || admission.applicant);
    if (applicant) {
      applicant.status = 'Confirmed';
      if (!applicant.program) applicant.program = admission.program?._id || admission.program;
      if (!applicant.academicYear) applicant.academicYear = admission.academicYear?._id || admission.academicYear;
      await applicant.save();
    }

    res.json({ message: 'Admission confirmed successfully', admission });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Update fee status
// @route   PATCH /api/admissions/:id/fee
const updateFeeStatus = async (req, res) => {
  try {
    const { feeStatus, feeAmount } = req.body;
    const admission = await Admission.findById(req.params.id);
    if (!admission) return res.status(404).json({ message: 'Admission not found' });

    admission.feeStatus = feeStatus;
    if (feeAmount) admission.feeAmount = feeAmount;
    if (feeStatus === 'Paid') admission.feePaidDate = new Date();
    await admission.save();

    res.json({ message: 'Fee status updated', admission });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// @desc    Get all admissions
// @route   GET /api/admissions
const getAdmissions = async (req, res) => {
  try {
    const query = {};
    if (req.query.status) query.status = req.query.status;
    if (req.query.academicYear) query.academicYear = req.query.academicYear;
    if (req.query.program) query.program = req.query.program;
    if (req.query.quotaType) query.quotaType = req.query.quotaType;
    if (req.query.feeStatus) query.feeStatus = req.query.feeStatus;

    const admissions = await Admission.find(query)
      .populate('applicant', 'firstName lastName email phone category quotaType status')
      .populate('program', 'name code courseType')
      .populate('academicYear', 'year')
      .sort('-createdAt');
    res.json(admissions);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// @desc    Get single admission
// @route   GET /api/admissions/:id
const getAdmission = async (req, res) => {
  try {
    const admission = await Admission.findById(req.params.id)
      .populate('applicant')
      .populate({ path: 'program', populate: [{ path: 'department', select: 'name' }, { path: 'institution', select: 'name code' }] })
      .populate('academicYear', 'year')
      .populate('seatMatrix');
    if (!admission) return res.status(404).json({ message: 'Admission not found' });
    res.json(admission);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// @desc    Cancel admission (release seat)
// @route   PATCH /api/admissions/:id/cancel
const cancelAdmission = async (req, res) => {
  try {
    const admission = await Admission.findById(req.params.id);
    if (!admission) return res.status(404).json({ message: 'Admission not found' });
    if (admission.status === 'Confirmed') {
      return res.status(400).json({ message: 'Confirmed admission cannot be cancelled' });
    }

    // Release seat
    const matrix = await SeatMatrix.findById(admission.seatMatrix);
    if (matrix) {
      const quotaIndex = matrix.quotas.findIndex(q => q.type === admission.quotaType);
      if (quotaIndex !== -1 && matrix.quotas[quotaIndex].filledSeats > 0) {
        matrix.quotas[quotaIndex].filledSeats -= 1;
        await matrix.save();
      }
    }

    admission.status = 'Cancelled';
    await admission.save();
    await Applicant.findByIdAndUpdate(admission.applicant, { status: 'Applied' });

    res.json({ message: 'Admission cancelled and seat released', admission });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { allocateSeat, confirmAdmission, updateFeeStatus, getAdmissions, getAdmission, cancelAdmission };
