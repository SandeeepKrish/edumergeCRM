const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Submitted', 'Verified'], default: 'Pending' },
});

const applicantSchema = new mongoose.Schema({
  // Basic Details (15 fields max)
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  category: { type: String, enum: ['GM', 'SC', 'ST', 'OBC', 'EWS', 'Other'], required: true },
  nationality: { type: String, default: 'Indian' },
  aadharNumber: String,

  // Academic
  qualifyingExam: { type: String, required: true }, // e.g., "12th", "Diploma"
  qualifyingMarks: { type: Number, required: true }, // percentage
  qualifyingBoard: String,
  qualifyingYear: Number,

  // Program preferences
  program: { type: mongoose.Schema.Types.ObjectId, ref: 'Program', required: true },
  academicYear: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademicYear', required: true },
  entryType: { type: String, enum: ['Regular', 'Lateral'], required: true },
  quotaType: { type: String, enum: ['KCET', 'COMEDK', 'Management', 'NRI', 'SNQ'], required: true },
  allotmentNumber: String, // For govt quota

  // Documents
  documents: [documentSchema],

  // Status
  status: {
    type: String,
    enum: ['Applied', 'Documents Pending', 'Documents Verified', 'Seat Allocated', 'Confirmed', 'Rejected'],
    default: 'Applied'
  },

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Applicant', applicantSchema);
