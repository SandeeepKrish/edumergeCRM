const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getApplicants, getApplicant, createApplicant, updateApplicant, updateDocuments } = require('../controllers/applicantController');

router.route('/')
  .get(protect, getApplicants)
  .post(protect, authorize('admin', 'officer'), createApplicant);
router.route('/:id')
  .get(protect, getApplicant)
  .put(protect, authorize('admin', 'officer'), updateApplicant);
router.patch('/:id/documents', protect, authorize('admin', 'officer'), updateDocuments);

module.exports = router;
