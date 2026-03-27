const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getInstitutions, createInstitution, updateInstitution, deleteInstitution,
  getCampuses, createCampus, updateCampus, deleteCampus,
  getDepartments, createDepartment, updateDepartment, deleteDepartment,
  getPrograms, createProgram, updateProgram, deleteProgram,
  getAcademicYears, createAcademicYear, updateAcademicYear,
} = require('../controllers/masterController');

// Institutions
router.route('/institutions')
  .get(protect, getInstitutions)
  .post(protect, authorize('admin'), createInstitution);
router.route('/institutions/:id')
  .put(protect, authorize('admin'), updateInstitution)
  .delete(protect, authorize('admin'), deleteInstitution);

// Campuses
router.route('/campuses')
  .get(protect, getCampuses)
  .post(protect, authorize('admin'), createCampus);
router.route('/campuses/:id')
  .put(protect, authorize('admin'), updateCampus)
  .delete(protect, authorize('admin'), deleteCampus);

// Departments
router.route('/departments')
  .get(protect, getDepartments)
  .post(protect, authorize('admin'), createDepartment);
router.route('/departments/:id')
  .put(protect, authorize('admin'), updateDepartment)
  .delete(protect, authorize('admin'), deleteDepartment);

// Programs
router.route('/programs')
  .get(protect, getPrograms)
  .post(protect, authorize('admin'), createProgram);
router.route('/programs/:id')
  .put(protect, authorize('admin'), updateProgram)
  .delete(protect, authorize('admin'), deleteProgram);

// Academic Years
router.route('/academic-years')
  .get(protect, getAcademicYears)
  .post(protect, authorize('admin'), createAcademicYear);
router.route('/academic-years/:id')
  .put(protect, authorize('admin'), updateAcademicYear);

module.exports = router;
