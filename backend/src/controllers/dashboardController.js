const SeatMatrix = require('../models/SeatMatrix');
const Applicant = require('../models/Applicant');
const Admission = require('../models/Admission');
const Program = require('../models/Program');

// @desc    Get dashboard stats
// @route   GET /api/dashboard
const getDashboardStats = async (req, res) => {
  try {
    const { academicYear } = req.query;
    const matchQuery = academicYear ? { academicYear } : {};

    // Seat matrices for overview
    const matrices = await SeatMatrix.find(academicYear ? { academicYear } : {})
      .populate({ path: 'program', select: 'name code courseType' })
      .populate('academicYear', 'year');

    // Total intake and filled
    let totalIntake = 0;
    let totalFilled = 0;
    const quotaSummary = {};

    matrices.forEach(m => {
      totalIntake += m.totalIntake;
      m.quotas.forEach(q => {
        totalFilled += q.filledSeats;
        if (!quotaSummary[q.type]) {
          quotaSummary[q.type] = { total: 0, filled: 0, available: 0 };
        }
        quotaSummary[q.type].total += q.totalSeats;
        quotaSummary[q.type].filled += q.filledSeats;
        quotaSummary[q.type].available += (q.totalSeats - q.filledSeats);
      });
    });

    // Applicant stats
    const totalApplicants = await Applicant.countDocuments(matchQuery);
    const applicantsByStatus = await Applicant.aggregate([
      { $match: matchQuery },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Pending documents
    const pendingDocuments = await Applicant.countDocuments({
      ...matchQuery,
      'documents.status': { $in: ['Pending'] },
    });

    // Admission stats
    const totalAdmissions = await Admission.countDocuments(matchQuery);
    const confirmedAdmissions = await Admission.countDocuments({ ...matchQuery, status: 'Confirmed' });
    const pendingFee = await Admission.countDocuments({ ...matchQuery, feeStatus: 'Pending' });
    const paidFee = await Admission.countDocuments({ ...matchQuery, feeStatus: 'Paid' });

    // Program-wise seat data
    const programData = matrices.map(m => ({
      programName: m.program?.name || 'Unknown',
      programCode: m.program?.code || '',
      courseType: m.program?.courseType || '',
      totalIntake: m.totalIntake,
      filledSeats: m.quotas.reduce((acc, q) => acc + q.filledSeats, 0),
      remainingSeats: m.totalIntake - m.quotas.reduce((acc, q) => acc + q.filledSeats, 0),
      quotas: m.quotas,
    }));

    res.json({
      overview: {
        totalIntake,
        totalFilled,
        totalRemaining: totalIntake - totalFilled,
        fillPercentage: totalIntake > 0 ? Math.round((totalFilled / totalIntake) * 100) : 0,
      },
      quotaSummary,
      applicants: {
        total: totalApplicants,
        byStatus: applicantsByStatus,
        pendingDocuments,
      },
      admissions: {
        total: totalAdmissions,
        confirmed: confirmedAdmissions,
        pendingFee,
        paidFee,
      },
      programData,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getDashboardStats };
