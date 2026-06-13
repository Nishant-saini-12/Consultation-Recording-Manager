const express = require('express');
const router = express.Router();
const { 
  getAllUsers, 
  getSystemAnalytics,
  getAllConsultants,
  createConsultant,
  updateConsultant,
  deleteConsultant
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/users', protect, admin, getAllUsers);
router.get('/analytics', protect, admin, getSystemAnalytics);

router.route('/consultants')
  .get(protect, admin, getAllConsultants)
  .post(protect, admin, createConsultant);

router.route('/consultants/:id')
  .put(protect, admin, updateConsultant)
  .delete(protect, admin, deleteConsultant);

module.exports = router;
