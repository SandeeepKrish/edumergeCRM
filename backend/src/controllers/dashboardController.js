const SeatMatrix = require('../models/SeatMatrix');
const Applicant = require('../models/Applicant');
const Admission = require('../models/Admission');
const Program = require('../models/Program');
const mongoose = require('mongoose');

// @desc    Get dashboard stats
// @route   GET /api/dashboard
const getDashboardStats = async (req, res) => {
  try {
    const { academicYear } = req.query;
    const matchQuery = academicYear ? { academicYear: new mongoose.Types.ObjectId(academicYear) } : {};

    // Seat matrices for overview
    const matrices = await SeatMatrix.find(academicYear ? { academicYear: new mongoose.Types.ObjectId(academicYear) } : {})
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

    // Admission stats — count all (not filtered by year since some admissions may lack academicYear)
    // We use academicYear filter only when data is complete; otherwise count all active records
    const admissionQuery = academicYear ? { academicYear: new mongoose.Types.ObjectId(academicYear) } : {};
    // Fallback: if year-filtered count is 0 but total exists, use unfiltered count
    let totalAdmissions = await Admission.countDocuments(admissionQuery);
    let confirmedAdmissions = await Admission.countDocuments({ ...admissionQuery, status: 'Confirmed' });
    let allocatedAdmissions = await Admission.countDocuments({ ...admissionQuery, status: { $in: ['Allocated', 'Confirmed'] } });
    let pendingFee = await Admission.countDocuments({ ...admissionQuery, feeStatus: 'Pending', status: { $ne: 'Cancelled' } });
    let paidFee = await Admission.countDocuments({ ...admissionQuery, feeStatus: 'Paid' });

    // If year filter returns 0 admissions but there are admissions in DB, show all admissions
    if (totalAdmissions === 0 && academicYear) {
      totalAdmissions = await Admission.countDocuments({});
      confirmedAdmissions = await Admission.countDocuments({ status: 'Confirmed' });
      allocatedAdmissions = await Admission.countDocuments({ status: { $in: ['Allocated', 'Confirmed'] } });
      pendingFee = await Admission.countDocuments({ feeStatus: 'Pending', status: { $ne: 'Cancelled' } });
      paidFee = await Admission.countDocuments({ feeStatus: 'Paid' });
    }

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
        allocated: allocatedAdmissions,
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
