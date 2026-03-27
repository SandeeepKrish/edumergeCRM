const SeatMatrix = require('../models/SeatMatrix');
const Program = require('../models/Program');

// @desc    Get all seat matrices
// @route   GET /api/seat-matrix
const getSeatMatrices = async (req, res) => {
  try {
    const query = {};
    if (req.query.program) query.program = req.query.program;
    if (req.query.academicYear) query.academicYear = req.query.academicYear;
    const matrices = await SeatMatrix.find(query)
      .populate({ path: 'program', populate: [{ path: 'department', select: 'name code' }, { path: 'institution', select: 'name code' }] })
      .populate('academicYear', 'year')
      .sort('-createdAt');
    res.json(matrices);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// @desc    Get single seat matrix
// @route   GET /api/seat-matrix/:id
const getSeatMatrix = async (req, res) => {
  try {
    const matrix = await SeatMatrix.findById(req.params.id)
      .populate({ path: 'program', populate: [{ path: 'department', select: 'name code' }, { path: 'institution', select: 'name code' }] })
      .populate('academicYear', 'year');
    if (!matrix) return res.status(404).json({ message: 'Seat matrix not found' });
    res.json(matrix);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// @desc    Create seat matrix
// @route   POST /api/seat-matrix
const createSeatMatrix = async (req, res) => {
  try {
    // Check duplicate
    const existing = await SeatMatrix.findOne({ program: req.body.program, academicYear: req.body.academicYear });
    if (existing) {
      return res.status(400).json({ message: 'Seat matrix already exists for this program and academic year' });
    }
    const matrix = new SeatMatrix(req.body);
    await matrix.save(); // triggers pre-save validation
    await matrix.populate([
      { path: 'program', populate: [{ path: 'department', select: 'name code' }, { path: 'institution', select: 'name code' }] },
      { path: 'academicYear', select: 'year' }
    ]);
    res.status(201).json(matrix);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

// @desc    Update seat matrix (only totalIntake and quota totalSeats)
// @route   PUT /api/seat-matrix/:id
const updateSeatMatrix = async (req, res) => {
  try {
    const matrix = await SeatMatrix.findById(req.params.id);
    if (!matrix) return res.status(404).json({ message: 'Seat matrix not found' });

    matrix.totalIntake = req.body.totalIntake || matrix.totalIntake;
    matrix.quotas = req.body.quotas || matrix.quotas;
    matrix.supernumerarySeats = req.body.supernumerarySeats ?? matrix.supernumerarySeats;

    await matrix.save();
    await matrix.populate([
      { path: 'program', populate: [{ path: 'department', select: 'name code' }, { path: 'institution', select: 'name code' }] },
      { path: 'academicYear', select: 'year' }
    ]);
    res.json(matrix);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

// @desc    Get seat availability for a program+year+quota
// @route   GET /api/seat-matrix/availability
const checkAvailability = async (req, res) => {
  try {
    const { program, academicYear, quotaType } = req.query;
    const matrix = await SeatMatrix.findOne({ program, academicYear });
    if (!matrix) return res.status(404).json({ message: 'Seat matrix not found' });

    const quota = matrix.quotas.find(q => q.type === quotaType);
    if (!quota) return res.status(404).json({ message: 'Quota not configured' });

    const available = quota.totalSeats - quota.filledSeats;
    res.json({
      quotaType,
      totalSeats: quota.totalSeats,
      filledSeats: quota.filledSeats,
      available,
      isAvailable: available > 0,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getSeatMatrices, getSeatMatrix, createSeatMatrix, updateSeatMatrix, checkAvailability };
