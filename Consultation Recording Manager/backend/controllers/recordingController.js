const fs = require('fs');
const path = require('path');
const Recording = require('../models/Recording');
const Consultation = require('../models/Consultation');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const aiService = require('../services/aiService');

// @desc    Upload recording file (audio/video)
// @route   POST /api/recordings/upload
// @access  Private
const uploadRecording = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { consultationId } = req.body;
    if (!consultationId) {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ message: 'Consultation ID is required' });
    }

    // Admins cannot upload recordings
    if (req.user.role === 'admin') {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(403).json({ message: 'Admins are not authorized to upload recordings' });
    }

    const consultation = await Consultation.findById(consultationId);
    if (!consultation) {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(404).json({ message: 'Consultation not found' });
    }

    // SECURITY RULE 2 & 3: Check tenant and consultant ownership
    if (consultation.organization.toString() !== req.user.organization.toString()) {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(403).json({ message: 'Access denied. Consultation belongs to another organization.' });
    }

    if (consultation.consultant.toString() !== req.user._id.toString()) {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(403).json({ message: 'Not authorized to upload recordings for this consultation' });
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    const isVideo = ['.mp4', '.mov'].includes(ext) || req.file.mimetype.startsWith('video/');
    const fileType = isVideo ? 'video' : 'audio';

    let fileUrl = '';
    let publicId = '';

    if (isCloudinaryConfigured) {
      console.log('Uploading file to Cloudinary...');
      try {
        const uploadResult = await cloudinary.uploader.upload(req.file.path, {
          resource_type: isVideo ? 'video' : 'auto',
          folder: 'consultation_recordings',
        });
        
        fileUrl = uploadResult.secure_url;
        publicId = uploadResult.public_id;
        
        // Remove local temp file
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
      } catch (uploadError) {
        console.error('Cloudinary upload error:', uploadError);
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
        return res.status(500).json({ message: `Cloudinary upload failed: ${uploadError.message}` });
      }
    } else {
      // Local fallback mode: file stays in uploads, set relative static path
      console.log('Cloudinary not configured. Storing file locally...');
      fileUrl = `/uploads/${req.file.filename}`;
      publicId = `local-${req.file.filename}`;
    }

    const recording = await Recording.create({
      fileName: req.file.originalname,
      fileUrl,
      publicId,
      fileSize: req.file.size,
      fileType,
      consultation: consultationId,
      consultant: req.user._id,
      organization: req.user.organization, // Bind to organization
      status: 'uploaded',
    });

    return res.status(201).json(recording);
  } catch (error) {
    console.error('Recording upload error:', error);
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {}
    }
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get all recordings (with filters & search)
// @route   GET /api/recordings
// @access  Private
const getRecordings = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    // Filter by organization
    let query = { organization: req.user.organization };
    
    // If consultant, restrict to their own recordings
    if (req.user.role !== 'admin') {
      query.consultant = req.user._id;
    }

    // Filter by type
    if (req.query.fileType) {
      query.fileType = req.query.fileType;
    }

    // Filter by date
    if (req.query.startDate || req.query.endDate) {
      query.createdAt = {};
      if (req.query.startDate) {
        query.createdAt.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        query.createdAt.$lte = new Date(req.query.endDate);
      }
    }

    // Filter by consultation
    if (req.query.consultationId) {
      query.consultation = req.query.consultationId;
    }

    // Search filter: clientName, notes, recording fileName, transcript
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      
      // Find matching consultations within organization
      const matchingConsultations = await Consultation.find({
        organization: req.user.organization,
        $or: [
          { clientName: searchRegex },
          { consultationNotes: searchRegex },
        ],
      }).select('_id');
      
      const consultationIds = matchingConsultations.map((c) => c._id);
      
      query.$and = [
        { organization: req.user.organization },
        {
          $or: [
            { fileName: searchRegex },
            { transcript: searchRegex },
            { consultation: { $in: consultationIds } },
          ]
        }
      ];
    }

    const total = await Recording.countDocuments(query);
    const recordings = await Recording.find(query)
      .populate('consultation', 'clientName clientEmail clientPhone consultationType')
      .populate('consultant', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.json({
      recordings,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    console.error('Get recordings error:', error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get single recording by ID
// @route   GET /api/recordings/:id
// @access  Private
const getRecordingById = async (req, res) => {
  try {
    const recording = await Recording.findById(req.params.id)
      .populate('consultation', 'clientName clientEmail clientPhone consultationType')
      .populate('consultant', 'name email');

    if (!recording) {
      return res.status(404).json({ message: 'Recording not found' });
    }

    // Check organization boundary
    if (recording.organization.toString() !== req.user.organization.toString()) {
      return res.status(403).json({ message: 'Access denied. Resource belongs to another organization.' });
    }

    // Check ownership for consultants
    if (req.user.role !== 'admin' && recording.consultant._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this recording' });
    }

    return res.json(recording);
  } catch (error) {
    console.error('Get recording error:', error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Delete recording
// @route   DELETE /api/recordings/:id
// @access  Private
const deleteRecording = async (req, res) => {
  try {
    const recording = await Recording.findById(req.params.id);

    if (!recording) {
      return res.status(404).json({ message: 'Recording not found' });
    }

    // Check organization boundary
    if (recording.organization.toString() !== req.user.organization.toString()) {
      return res.status(403).json({ message: 'Access denied. Resource belongs to another organization.' });
    }

    // Admins cannot delete recordings
    if (req.user.role === 'admin') {
      return res.status(403).json({ message: 'Admins are not authorized to delete recordings' });
    }

    // Consultants can only delete their own recordings
    if (recording.consultant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this recording' });
    }

    // Delete from Cloudinary if applicable
    if (recording.publicId && isCloudinaryConfigured && !recording.publicId.startsWith('local-')) {
      try {
        await cloudinary.uploader.destroy(recording.publicId, {
          resource_type: recording.fileType === 'video' ? 'video' : 'raw',
        });
      } catch (cloudinaryError) {
        console.error(`Failed to delete Cloudinary asset ${recording.publicId}:`, cloudinaryError);
      }
    }

    // Delete local file if local fallback
    if (recording.fileUrl.startsWith('/uploads/')) {
      const localPath = path.join(__dirname, '..', recording.fileUrl);
      if (fs.existsSync(localPath)) {
        try {
          fs.unlinkSync(localPath);
        } catch (err) {
          console.error(`Failed to delete local file ${localPath}:`, err);
        }
      }
    }

    await recording.deleteOne();
    return res.json({ message: 'Recording deleted successfully' });
  } catch (error) {
    console.error('Delete recording error:', error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Generate Transcript
// @route   POST /api/recordings/:id/transcript
// @access  Private
const generateTranscript = async (req, res) => {
  try {
    const recording = await Recording.findById(req.params.id);

    if (!recording) {
      return res.status(404).json({ message: 'Recording not found' });
    }

    // Check organization boundary
    if (recording.organization.toString() !== req.user.organization.toString()) {
      return res.status(403).json({ message: 'Access denied. Resource belongs to another organization.' });
    }

    // Admins cannot generate transcripts
    if (req.user.role === 'admin') {
      return res.status(403).json({ message: 'Admins are not authorized to generate transcripts' });
    }

    // Verify consultant ownership
    if (recording.consultant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this recording' });
    }

    let isLocal = false;
    let fileSource = recording.fileUrl;

    if (recording.fileUrl.startsWith('/uploads/')) {
      isLocal = true;
      fileSource = path.join(__dirname, '..', recording.fileUrl);
    }

    console.log(`Starting transcription for recording: ${recording.fileName}`);
    const transcriptText = await aiService.generateTranscript(fileSource, isLocal);

    recording.transcript = transcriptText;
    recording.status = 'transcribed';
    await recording.save();

    return res.json(recording);
  } catch (error) {
    console.error('Generate transcript error:', error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Generate AI Summary
// @route   POST /api/recordings/:id/summary
// @access  Private
const generateSummary = async (req, res) => {
  try {
    const recording = await Recording.findById(req.params.id);

    if (!recording) {
      return res.status(404).json({ message: 'Recording not found' });
    }

    // Check organization boundary
    if (recording.organization.toString() !== req.user.organization.toString()) {
      return res.status(403).json({ message: 'Access denied. Resource belongs to another organization.' });
    }

    // Admins cannot generate summaries
    if (req.user.role === 'admin') {
      return res.status(403).json({ message: 'Admins are not authorized to generate summaries' });
    }

    // Verify consultant ownership
    if (recording.consultant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this recording' });
    }

    let currentTranscript = recording.transcript;

    // Auto-transcribe if empty
    if (!currentTranscript) {
      let isLocal = false;
      let fileSource = recording.fileUrl;

      if (recording.fileUrl.startsWith('/uploads/')) {
        isLocal = true;
        fileSource = path.join(__dirname, '..', recording.fileUrl);
      }

      console.log(`Recording not transcribed yet. Transcribing first...`);
      currentTranscript = await aiService.generateTranscript(fileSource, isLocal);
      recording.transcript = currentTranscript;
      recording.status = 'transcribed';
    }

    console.log(`Starting AI summarization for recording: ${recording.fileName}`);
    const summaryData = await aiService.generateSummary(currentTranscript);

    recording.summary = summaryData;
    recording.status = 'summarized';
    await recording.save();

    return res.json(recording);
  } catch (error) {
    console.error('Generate summary error:', error);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  uploadRecording,
  getRecordings,
  getRecordingById,
  deleteRecording,
  generateTranscript,
  generateSummary,
};
