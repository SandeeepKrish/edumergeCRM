require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./src/config/db');
const User = require('./src/models/User');
const Institution = require('./src/models/Institution');
const Campus = require('./src/models/Campus');
const Department = require('./src/models/Department');
const Program = require('./src/models/Program');
const AcademicYear = require('./src/models/AcademicYear');
const SeatMatrix = require('./src/models/SeatMatrix');

const seed = async () => {
  await connectDB();

  console.log('🌱 Seeding database...');

  // Clear existing data
  await User.deleteMany({});
  await Institution.deleteMany({});
  await Campus.deleteMany({});
  await Department.deleteMany({});
  await Program.deleteMany({});
  await AcademicYear.deleteMany({});
  await SeatMatrix.deleteMany({});

  // Users
  const admin = await User.create({ name: 'Admin User', email: 'admin@college.edu', password: 'Admin@123', role: 'admin' });
  const officer = await User.create({ name: 'Admission Officer', email: 'officer@college.edu', password: 'Officer@123', role: 'officer' });
  const mgmt = await User.create({ name: 'Management User', email: 'mgmt@college.edu', password: 'Mgmt@123', role: 'management' });

  // Institution
  const inst = await Institution.create({
    name: 'REVA University',
    code: 'REVA',
    address: 'Rukmini Knowledge Park, Bengaluru',
    email: 'info@reva.edu.in',
    phone: '080-46970000',
  });

  // Campus
  const campus = await Campus.create({ name: 'Main Campus', code: 'MC', institution: inst._id, address: 'Bengaluru' });

  // Departments
  const csDept = await Department.create({ name: 'Computer Science', code: 'CS', campus: campus._id, institution: inst._id });
  const ecDept = await Department.create({ name: 'Electronics & Communication', code: 'EC', campus: campus._id, institution: inst._id });
  const meDept = await Department.create({ name: 'Mechanical Engineering', code: 'ME', campus: campus._id, institution: inst._id });

  // Programs
  const cse = await Program.create({ name: 'Computer Science & Engineering', code: 'CSE', department: csDept._id, campus: campus._id, institution: inst._id, courseType: 'UG', entryType: 'Regular', duration: 4 });
  const aiml = await Program.create({ name: 'AI & Machine Learning', code: 'AIML', department: csDept._id, campus: campus._id, institution: inst._id, courseType: 'UG', entryType: 'Regular', duration: 4 });
  const ece = await Program.create({ name: 'Electronics & Communication Engg', code: 'ECE', department: ecDept._id, campus: campus._id, institution: inst._id, courseType: 'UG', entryType: 'Regular', duration: 4 });
  const mtech = await Program.create({ name: 'M.Tech Computer Science', code: 'MTCS', department: csDept._id, campus: campus._id, institution: inst._id, courseType: 'PG', entryType: 'Regular', duration: 2 });

  // Academic Year
  const ay = await AcademicYear.create({ year: '2026-27', startDate: new Date('2026-08-01'), endDate: new Date('2027-05-31'), isActive: true, isCurrent: true });

  // Seat Matrices
  await SeatMatrix.create({
    program: cse._id, academicYear: ay._id, totalIntake: 120,
    quotas: [
      { type: 'KCET', totalSeats: 60, filledSeats: 45, admissionMode: 'Government' },
      { type: 'COMEDK', totalSeats: 30, filledSeats: 20, admissionMode: 'Government' },
      { type: 'Management', totalSeats: 30, filledSeats: 12, admissionMode: 'Management' },
    ],
    supernumerarySeats: 5,
  });

  await SeatMatrix.create({
    program: aiml._id, academicYear: ay._id, totalIntake: 60,
    quotas: [
      { type: 'KCET', totalSeats: 30, filledSeats: 18, admissionMode: 'Government' },
      { type: 'COMEDK', totalSeats: 15, filledSeats: 8, admissionMode: 'Government' },
      { type: 'Management', totalSeats: 15, filledSeats: 5, admissionMode: 'Management' },
    ],
  });

  await SeatMatrix.create({
    program: ece._id, academicYear: ay._id, totalIntake: 60,
    quotas: [
      { type: 'KCET', totalSeats: 30, filledSeats: 10, admissionMode: 'Government' },
      { type: 'COMEDK', totalSeats: 15, filledSeats: 5, admissionMode: 'Government' },
      { type: 'Management', totalSeats: 15, filledSeats: 3, admissionMode: 'Management' },
    ],
  });

  await SeatMatrix.create({
    program: mtech._id, academicYear: ay._id, totalIntake: 30,
    quotas: [
      { type: 'Management', totalSeats: 30, filledSeats: 8, admissionMode: 'Management' },
    ],
  });

  console.log('✅ Seed data created successfully!');
  console.log('\n📧 Login Credentials:');
  console.log('  Admin    → admin@college.edu / Admin@123');
  console.log('  Officer  → officer@college.edu / Officer@123');
  console.log('  Mgmt     → mgmt@college.edu / Mgmt@123');

  mongoose.disconnect();
};

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
