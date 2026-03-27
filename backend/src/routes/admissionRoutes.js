const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { allocateSeat, confirmAdmission, updateFeeStatus, getAdmissions, getAdmission, cancelAdmission } = require('../controllers/admissionController');

router.route('/')
  .get(protect, getAdmissions);
router.post('/allocate', protect, authorize('admin', 'officer'), allocateSeat);
router.route('/:id')
  .get(protect, getAdmission);
router.post('/:id/confirm', protect, authorize('admin', 'officer'), confirmAdmission);
router.patch('/:id/fee', protect, authorize('admin', 'officer'), updateFeeStatus);
router.patch('/:id/cancel', protect, authorize('admin', 'officer'), cancelAdmission);

module.exports = router;
