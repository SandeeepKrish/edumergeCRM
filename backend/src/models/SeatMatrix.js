const mongoose = require('mongoose');

const quotaSchema = new mongoose.Schema({
  type: { type: String, enum: ['KCET', 'COMEDK', 'Management', 'NRI', 'SNQ'], required: true },
  totalSeats: { type: Number, required: true, min: 0 },
  filledSeats: { type: Number, default: 0 },
  admissionMode: { type: String, enum: ['Government', 'Management'], required: true },
});

const seatMatrixSchema = new mongoose.Schema({
  program: { type: mongoose.Schema.Types.ObjectId, ref: 'Program', required: true },
  academicYear: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademicYear', required: true },
  totalIntake: { type: Number, required: true },
  quotas: [quotaSchema],
  supernumerarySeats: { type: Number, default: 0 },
  supernumeraryFilled: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Validate that quota seats don't exceed intake
seatMatrixSchema.pre('save', function () {
  const totalQuotaSeats = this.quotas.reduce((acc, q) => acc + q.totalSeats, 0);
  if (totalQuotaSeats > this.totalIntake) {
    throw new Error(`Total quota seats (${totalQuotaSeats}) cannot exceed total intake (${this.totalIntake})`);
  }
});

module.exports = mongoose.model('SeatMatrix', seatMatrixSchema);
