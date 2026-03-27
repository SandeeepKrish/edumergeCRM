const mongoose = require('mongoose');

const academicYearSchema = new mongoose.Schema({
  year: { type: String, required: true, unique: true }, // e.g. "2026-27"
  startDate: Date,
  endDate: Date,
  isActive: { type: Boolean, default: false },
  isCurrent: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('AcademicYear', academicYearSchema);
