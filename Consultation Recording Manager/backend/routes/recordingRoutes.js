const express = require('express');
const router = express.Router();
const {
  uploadRecording,
  getRecordings,
  getRecordingById,
  deleteRecording,
  generateTranscript,
  generateSummary,
} = require('../controllers/recordingController');
const { protect, consultantOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/')
  .get(protect, getRecordings);

router.post('/upload', protect, consultantOnly, upload.single('recording'), uploadRecording);

router.route('/:id')
  .get(protect, getRecordingById)
  .delete(protect, consultantOnly, deleteRecording);

router.post('/:id/transcript', protect, consultantOnly, generateTranscript);
router.post('/:id/summary', protect, consultantOnly, generateSummary);

module.exports = router;
