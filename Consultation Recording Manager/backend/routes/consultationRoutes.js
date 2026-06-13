const express = require('express');
const router = express.Router();
const {
  getConsultations,
  getConsultationById,
  createConsultation,
  updateConsultation,
  deleteConsultation,
} = require('../controllers/consultationController');
const { protect, consultantOnly } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getConsultations)
  .post(protect, consultantOnly, createConsultation);

router.route('/:id')
  .get(protect, getConsultationById)
  .put(protect, consultantOnly, updateConsultation)
  .delete(protect, consultantOnly, deleteConsultation);

module.exports = router;
