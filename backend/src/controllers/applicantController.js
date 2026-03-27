const Applicant = require('../models/Applicant');

const DEFAULT_DOCUMENTS = [
  '10th Marksheet',
  '12th / Diploma Marksheet',
  'Transfer Certificate',
  'Migration Certificate',
  'Category Certificate',
  'Passport Photo',
  'Aadhar Card',
  'Medical Certificate',
];

// @desc    Get all applicants
// @route   GET /api/applicants
const getApplicants = async (req, res) => {
  try {
    const query = {};
    if (req.query.program) query.program = req.query.program;
    if (req.query.academicYear) query.academicYear = req.query.academicYear;
    if (req.query.status) query.status = req.query.status;
    if (req.query.quotaType) query.quotaType = req.query.quotaType;

    const applicants = await Applicant.find(query)
      .populate('program', 'name code courseType')
      .populate('academicYear', 'year')
      .sort('-createdAt');
    res.json(applicants);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// @desc    Get single applicant
// @route   GET /api/applicants/:id
const getApplicant = async (req, res) => {
  try {
    const applicant = await Applicant.findById(req.params.id)
      .populate('program', 'name code courseType entryType')
      .populate('academicYear', 'year');
    if (!applicant) return res.status(404).json({ message: 'Applicant not found' });
    res.json(applicant);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// @desc    Create applicant
// @route   POST /api/applicants
const createApplicant = async (req, res) => {
  try {
    // Add default document checklist
    const documents = DEFAULT_DOCUMENTS.map(name => ({ name, status: 'Pending' }));
    const applicant = await Applicant.create({
      ...req.body,
      documents,
      createdBy: req.user._id,
      status: 'Applied',
    });
    await applicant.populate([
      { path: 'program', select: 'name code courseType entryType' },
      { path: 'academicYear', select: 'year' }
    ]);
    res.status(201).json(applicant);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

// @desc    Update applicant
// @route   PUT /api/applicants/:id
const updateApplicant = async (req, res) => {
  try {
    const applicant = await Applicant.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('program', 'name code courseType entryType')
      .populate('academicYear', 'year');
    if (!applicant) return res.status(404).json({ message: 'Applicant not found' });
    res.json(applicant);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

// @desc    Update document status
// @route   PATCH /api/applicants/:id/documents
const updateDocuments = async (req, res) => {
  try {
    const { documents } = req.body;
    const applicant = await Applicant.findById(req.params.id);
    if (!applicant) return res.status(404).json({ message: 'Applicant not found' });

    applicant.documents = documents;

    // Auto-update status based on doc status
    const allVerified = documents.every(d => d.status === 'Verified');
    const anyPending = documents.some(d => d.status === 'Pending');
    if (allVerified && applicant.status === 'Applied') {
      applicant.status = 'Documents Verified';
    } else if (!anyPending && !allVerified && applicant.status === 'Applied') {
      applicant.status = 'Documents Pending';
    }
    await applicant.save();
    res.json(applicant);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

module.exports = { getApplicants, getApplicant, createApplicant, updateApplicant, updateDocuments };
