const Institution = require('../models/Institution');
const Campus = require('../models/Campus');
const Department = require('../models/Department');
const Program = require('../models/Program');
const AcademicYear = require('../models/AcademicYear');

// ====== INSTITUTION ======
const getInstitutions = async (req, res) => {
  try {
    const institutions = await Institution.find({ isActive: true }).sort('name');
    res.json(institutions);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const createInstitution = async (req, res) => {
  try {
    const institution = await Institution.create(req.body);
    res.status(201).json(institution);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

const updateInstitution = async (req, res) => {
  try {
    const institution = await Institution.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(institution);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

const deleteInstitution = async (req, res) => {
  try {
    await Institution.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Institution deactivated' });
  } catch (err) { res.status(400).json({ message: err.message }); }
};

// ====== CAMPUS ======
const getCampuses = async (req, res) => {
  try {
    const query = req.query.institution ? { institution: req.query.institution, isActive: true } : { isActive: true };
    const campuses = await Campus.find(query).populate('institution', 'name code').sort('name');
    res.json(campuses);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const createCampus = async (req, res) => {
  try {
    const campus = await Campus.create(req.body);
    res.status(201).json(await campus.populate('institution', 'name code'));
  } catch (err) { res.status(400).json({ message: err.message }); }
};

const updateCampus = async (req, res) => {
  try {
    const campus = await Campus.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('institution', 'name code');
    res.json(campus);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

const deleteCampus = async (req, res) => {
  try {
    await Campus.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Campus deactivated' });
  } catch (err) { res.status(400).json({ message: err.message }); }
};

// ====== DEPARTMENT ======
const getDepartments = async (req, res) => {
  try {
    const query = { isActive: true };
    if (req.query.campus) query.campus = req.query.campus;
    if (req.query.institution) query.institution = req.query.institution;
    const departments = await Department.find(query).populate('campus', 'name code').populate('institution', 'name code').sort('name');
    res.json(departments);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const createDepartment = async (req, res) => {
  try {
    const dept = await Department.create(req.body);
    res.status(201).json(await dept.populate([{ path: 'campus', select: 'name code' }, { path: 'institution', select: 'name code' }]));
  } catch (err) { res.status(400).json({ message: err.message }); }
};

const updateDepartment = async (req, res) => {
  try {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate([{ path: 'campus', select: 'name code' }, { path: 'institution', select: 'name code' }]);
    res.json(dept);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

const deleteDepartment = async (req, res) => {
  try {
    await Department.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Department deactivated' });
  } catch (err) { res.status(400).json({ message: err.message }); }
};

// ====== PROGRAM ======
const getPrograms = async (req, res) => {
  try {
    const query = { isActive: true };
    if (req.query.department) query.department = req.query.department;
    if (req.query.campus) query.campus = req.query.campus;
    if (req.query.institution) query.institution = req.query.institution;
    const programs = await Program.find(query)
      .populate('department', 'name code')
      .populate('campus', 'name code')
      .populate('institution', 'name code')
      .sort('name');
    res.json(programs);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const createProgram = async (req, res) => {
  try {
    const program = await Program.create(req.body);
    res.status(201).json(await program.populate([
      { path: 'department', select: 'name code' },
      { path: 'campus', select: 'name code' },
      { path: 'institution', select: 'name code' },
    ]));
  } catch (err) { res.status(400).json({ message: err.message }); }
};

const updateProgram = async (req, res) => {
  try {
    const program = await Program.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate([{ path: 'department', select: 'name code' }, { path: 'campus', select: 'name code' }, { path: 'institution', select: 'name code' }]);
    res.json(program);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

const deleteProgram = async (req, res) => {
  try {
    await Program.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Program deactivated' });
  } catch (err) { res.status(400).json({ message: err.message }); }
};

// ====== ACADEMIC YEAR ======
const getAcademicYears = async (req, res) => {
  try {
    const years = await AcademicYear.find({}).sort('-year');
    res.json(years);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const createAcademicYear = async (req, res) => {
  try {
    if (req.body.isCurrent) {
      await AcademicYear.updateMany({}, { isCurrent: false });
    }
    const year = await AcademicYear.create(req.body);
    res.status(201).json(year);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

const updateAcademicYear = async (req, res) => {
  try {
    if (req.body.isCurrent) {
      await AcademicYear.updateMany({}, { isCurrent: false });
    }
    const year = await AcademicYear.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(year);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

module.exports = {
  getInstitutions, createInstitution, updateInstitution, deleteInstitution,
  getCampuses, createCampus, updateCampus, deleteCampus,
  getDepartments, createDepartment, updateDepartment, deleteDepartment,
  getPrograms, createProgram, updateProgram, deleteProgram,
  getAcademicYears, createAcademicYear, updateAcademicYear,
};
