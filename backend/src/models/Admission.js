const mongoose = require('mongoose');

const admissionSchema = new mongoose.Schema({
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'Applicant', required: true, unique: true },
  program: { type: mongoose.Schema.Types.ObjectId, ref: 'Program', required: true },
  academicYear: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademicYear', required: true },
  seatMatrix: { type: mongoose.Schema.Types.ObjectId, ref: 'SeatMatrix', required: true },
  quotaType: { type: String, enum: ['KCET', 'COMEDK', 'Management', 'NRI', 'SNQ'], required: true },
  admissionMode: { type: String, enum: ['Government', 'Management'], required: true },

  // Seat Allocation
  seatAllocated: { type: Boolean, default: false },
  allocationDate: Date,

  // Admission Number (generated on confirmation)
  admissionNumber: { type: String, unique: true, sparse: true },
  admissionDate: Date,

  // Fee Status
  feeStatus: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
  feeAmount: Number,
  feePaidDate: Date,

  // Overall Status
  status: {
    type: String,
    enum: ['Allocated', 'Confirmed', 'Cancelled'],
    default: 'Allocated'
  },

  allocatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  confirmedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  remarks: String,
}, { timestamps: true });

module.exports = mongoose.model('Admission', admissionSchema);
