const Consultation = require('../models/Consultation');
const Recording = require('../models/Recording');

// @desc    Get all consultations (with search, sort, pagination)
// @route   GET /api/consultations
// @access  Private
const getConsultations = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Multi-tenant: Filter by user's organization
    let query = { organization: req.user.organization };

    // Consultants can see all organization consultations, but optionally we can filter.
    // The prompt specifies: "View organization consultations (optional)".
    // Let's filter by consultant only if req.query.own === 'true' or similar, 
    // or by default show all organization consultations. Let's make it show organization-wide.
    
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query.$and = [
        { organization: req.user.organization },
        {
          $or: [
            { clientName: searchRegex },
            { clientEmail: searchRegex },
            { clientPhone: searchRegex },
            { consultationType: searchRegex },
            { consultationNotes: searchRegex },
          ]
        }
      ];
    }

    // Sorting
    let sort = {};
    if (req.query.sortBy) {
      const parts = req.query.sortBy.split(':');
      sort[parts[0]] = parts[1] === 'desc' ? -1 : 1;
    } else {
      sort.consultationDate = -1; // Default: newest first
    }

    const total = await Consultation.countDocuments(query);
    
    const consultations = await Consultation.find(query)
      .populate('consultant', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    return res.json({
      consultations,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    console.error('Get consultations error:', error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get single consultation by ID
// @route   GET /api/consultations/:id
// @access  Private
const getConsultationById = async (req, res) => {
  try {
    const consultation = await Consultation.findById(req.params.id).populate('consultant', 'name email');

    if (!consultation) {
      return res.status(404).json({ message: 'Consultation not found' });
    }

    // SECURITY RULE 2: Enforce absolute organization boundary (Return 403)
    if (consultation.organization.toString() !== req.user.organization.toString()) {
      return res.status(403).json({ message: 'Access denied. Resource belongs to another organization.' });
    }

    return res.json(consultation);
  } catch (error) {
    console.error('Get consultation by ID error:', error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new consultation
// @route   POST /api/consultations
// @access  Private
const createConsultation = async (req, res) => {
  try {
    const { clientName, clientPhone, clientEmail, consultationType, consultationNotes, consultationDate } = req.body;

    if (!clientName || !consultationType || !consultationDate) {
      return res.status(400).json({ message: 'Client Name, Consultation Type, and Date are required' });
    }

    // Admins cannot create consultations
    if (req.user.role === 'admin') {
      return res.status(403).json({ message: 'Admins are not authorized to create consultations' });
    }

    const consultation = await Consultation.create({
      clientName,
      clientPhone,
      clientEmail,
      consultationType,
      consultationNotes,
      consultationDate,
      consultant: req.user._id,
      organization: req.user.organization, // Bind to Organization
    });

    return res.status(201).json(consultation);
  } catch (error) {
    console.error('Create consultation error:', error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Update a consultation
// @route   PUT /api/consultations/:id
// @access  Private
const updateConsultation = async (req, res) => {
  try {
    const consultation = await Consultation.findById(req.params.id);

    if (!consultation) {
      return res.status(404).json({ message: 'Consultation not found' });
    }

    // SECURITY RULE 2: Enforce absolute organization boundary
    if (consultation.organization.toString() !== req.user.organization.toString()) {
      return res.status(403).json({ message: 'Access denied. Resource belongs to another organization.' });
    }

    // Consultants can only edit their own consultations (unless admin, but admin can't edit consultations per rules)
    if (req.user.role !== 'admin' && consultation.consultant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this consultation' });
    }

    // Double check: Admin cannot perform this action
    if (req.user.role === 'admin') {
      return res.status(403).json({ message: 'Admins are not authorized to update consultations' });
    }

    const { clientName, clientPhone, clientEmail, consultationType, consultationNotes, consultationDate } = req.body;

    consultation.clientName = clientName || consultation.clientName;
    consultation.clientPhone = clientPhone !== undefined ? clientPhone : consultation.clientPhone;
    consultation.clientEmail = clientEmail !== undefined ? clientEmail : consultation.clientEmail;
    consultation.consultationType = consultationType || consultation.consultationType;
    consultation.consultationNotes = consultationNotes !== undefined ? consultationNotes : consultation.consultationNotes;
    consultation.consultationDate = consultationDate || consultation.consultationDate;

    const updatedConsultation = await consultation.save();
    return res.json(updatedConsultation);
  } catch (error) {
    console.error('Update consultation error:', error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a consultation (and associated recordings)
// @route   DELETE /api/consultations/:id
// @access  Private
const deleteConsultation = async (req, res) => {
  try {
    const consultation = await Consultation.findById(req.params.id);

    if (!consultation) {
      return res.status(404).json({ message: 'Consultation not found' });
    }

    // SECURITY RULE 2: Enforce absolute organization boundary
    if (consultation.organization.toString() !== req.user.organization.toString()) {
      return res.status(403).json({ message: 'Access denied. Resource belongs to another organization.' });
    }

    // Consultants can only delete their own consultations
    if (req.user.role !== 'admin' && consultation.consultant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this consultation' });
    }

    // Admins cannot perform this action
    if (req.user.role === 'admin') {
      return res.status(403).json({ message: 'Admins are not authorized to delete consultations' });
    }

    // Find and delete all recordings associated with this consultation
    const recordings = await Recording.find({ consultation: consultation._id, organization: req.user.organization });
    for (const rec of recordings) {
      // Cloudinary deletion if keys present
      if (rec.publicId && process.env.CLOUDINARY_API_KEY) {
        try {
          const cloudinary = require('cloudinary').v2;
          await cloudinary.uploader.destroy(rec.publicId, { resource_type: rec.fileType === 'video' ? 'video' : 'raw' });
        } catch (cloudinaryError) {
          console.error(`Failed to delete file from Cloudinary: ${rec.publicId}`, cloudinaryError);
        }
      }
      // If local file, delete it
      if (rec.fileUrl.startsWith('/uploads/')) {
        const path = require('path');
        const fs = require('fs');
        const localPath = path.join(__dirname, '..', rec.fileUrl);
        if (fs.existsSync(localPath)) {
          fs.unlinkSync(localPath);
        }
      }
      await rec.deleteOne();
    }

    await consultation.deleteOne();
    return res.json({ message: 'Consultation and associated recordings deleted successfully' });
  } catch (error) {
    console.error('Delete consultation error:', error);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getConsultations,
  getConsultationById,
  createConsultation,
  updateConsultation,
  deleteConsultation,
};
