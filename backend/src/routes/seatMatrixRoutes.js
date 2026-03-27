const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getSeatMatrices, getSeatMatrix, createSeatMatrix, updateSeatMatrix, checkAvailability } = require('../controllers/seatMatrixController');

router.get('/availability', protect, checkAvailability);
router.route('/')
  .get(protect, getSeatMatrices)
  .post(protect, authorize('admin'), createSeatMatrix);
router.route('/:id')
  .get(protect, getSeatMatrix)
  .put(protect, authorize('admin'), updateSeatMatrix);

module.exports = router;
