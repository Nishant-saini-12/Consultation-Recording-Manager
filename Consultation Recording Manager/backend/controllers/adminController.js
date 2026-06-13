const User = require('../models/User');
const Consultation = require('../models/Consultation');
const Recording = require('../models/Recording');
const fs = require('fs');
const path = require('path');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

// @desc    Get all users in admin's organization
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ organization: req.user.organization }).select('-password');
    return res.json(users);
  } catch (error) {
    console.error('Get all users error:', error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get all consultants with stats in admin's organization
// @route   GET /api/admin/consultants
// @access  Private (Admin only)
const getAllConsultants = async (req, res) => {
  try {
    const consultants = await User.find({ 
      role: 'consultant', 
      organization: req.user.organization 
    }).sort({ createdAt: -1 });
    
    const list = await Promise.all(consultants.map(async (c) => {
      const consultsCount = await Consultation.countDocuments({ consultant: c._id, organization: req.user.organization });
      const recsCount = await Recording.countDocuments({ consultant: c._id, organization: req.user.organization });
      return {
        _id: c._id,
        name: c.name,
        email: c.email,
        status: c.status || 'active',
        consultationsCount: consultsCount,
        recordingsCount: recsCount,
        createdAt: c.createdAt,
      };
    }));

    return res.json(list);
  } catch (error) {
    console.error('Get consultants error:', error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new consultant in admin's organization
// @route   POST /api/admin/consultants
// @access  Private (Admin only)
const createConsultant = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const hasNumber = /\d/.test(password);
    if (!hasNumber) {
      return res.status(400).json({ message: 'Password must contain at least one number' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'consultant',
      organization: req.user.organization, // Locked to admin's organization
      status: 'active',
    });

    return res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    });
  } catch (error) {
    console.error('Create consultant error:', error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Update consultant details/status (admin only)
// @route   PUT /api/admin/consultants/:id
// @access  Private (Admin only)
const updateConsultant = async (req, res) => {
  try {
    const { name, email, status } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'Consultant not found' });
    }

    // SECURITY RULE 3: Verify target belongs to admin's organization
    if (user.organization.toString() !== req.user.organization.toString()) {
      return res.status(403).json({ message: 'Access denied. Consultant belongs to another organization.' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot modify administrator accounts' });
    }

    user.name = name || user.name;
    user.email = email || user.email;
    if (status) {
      user.status = status;
    }

    const updatedUser = await user.save();
    return res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      status: updatedUser.status,
    });
  } catch (error) {
    console.error('Update consultant error:', error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a consultant (and cascade delete their data) (admin only)
// @route   DELETE /api/admin/consultants/:id
// @access  Private (Admin only)
const deleteConsultant = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'Consultant not found' });
    }

    // SECURITY RULE 3: Verify target belongs to admin's organization
    if (user.organization.toString() !== req.user.organization.toString()) {
      return res.status(403).json({ message: 'Access denied. Consultant belongs to another organization.' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete administrator accounts' });
    }

    // Cascade delete: find all recordings
    const recordings = await Recording.find({ consultant: user._id, organization: req.user.organization });
    for (const rec of recordings) {
      // Cloudinary deletion
      if (rec.publicId && isCloudinaryConfigured && !rec.publicId.startsWith('local-')) {
        try {
          await cloudinary.uploader.destroy(rec.publicId, {
            resource_type: rec.fileType === 'video' ? 'video' : 'raw',
          });
        } catch (cloudinaryError) {
          console.error(`Failed to delete Cloudinary file: ${rec.publicId}`, cloudinaryError);
        }
      }
      // Local file deletion
      if (rec.fileUrl.startsWith('/uploads/')) {
        const localPath = path.join(__dirname, '..', rec.fileUrl);
        if (fs.existsSync(localPath)) {
          try {
            fs.unlinkSync(localPath);
          } catch (err) {
            console.error(`Failed to delete local file ${localPath}:`, err);
          }
        }
      }
      await rec.deleteOne();
    }

    // Delete consultations
    await Consultation.deleteMany({ consultant: user._id, organization: req.user.organization });

    // Delete user
    await user.deleteOne();

    return res.json({ message: 'Consultant and all associated consultations/recordings deleted successfully' });
  } catch (error) {
    console.error('Delete consultant error:', error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get system-wide analytics for admin's organization
// @route   GET /api/admin/analytics
// @access  Private (Admin only)
const getSystemAnalytics = async (req, res) => {
  try {
    const orgFilter = { organization: req.user.organization };

    const totalConsultants = await User.countDocuments({ role: 'consultant', ...orgFilter });
    const totalConsultations = await Consultation.countDocuments(orgFilter);
    const totalRecordings = await Recording.countDocuments(orgFilter);
    const totalSummaries = await Recording.countDocuments({ status: 'summarized', ...orgFilter });

    // Recent lists
    const recentConsultants = await User.find({ role: 'consultant', ...orgFilter })
      .select('name email status createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentConsultations = await Consultation.find(orgFilter)
      .populate('consultant', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentRecordings = await Recording.find(orgFilter)
      .populate('consultation', 'clientName')
      .populate('consultant', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    // Consultations per month (last 6 months)
    const consultationsPerMonth = await Consultation.aggregate([
      { $match: { organization: req.user.organization } },
      {
        $group: {
          _id: {
            year: { $year: '$consultationDate' },
            month: { $month: '$consultationDate' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 6 }
    ]);

    // Recordings per month (last 6 months)
    const recordingsPerMonth = await Recording.aggregate([
      { $match: { organization: req.user.organization } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 6 }
    ]);

    // Most Active Consultants - Top 5 ranked by consultations count
    const activeConsultants = await Consultation.aggregate([
      { $match: { organization: req.user.organization } },
      {
        $group: {
          _id: '$consultant',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    const activeConsultantsWithNames = await Promise.all(activeConsultants.map(async (item) => {
      const usr = await User.findById(item._id).select('name');
      return {
        name: usr ? usr.name : 'Unknown Consultant',
        count: item.count
      };
    }));

    // Format months helper
    const formatMonthName = (year, month) => {
      const date = new Date(year, month - 1);
      return date.toLocaleString('default', { month: 'short', year: '2-digit' });
    };

    return res.json({
      totals: {
        consultants: totalConsultants,
        consultations: totalConsultations,
        recordings: totalRecordings,
        summaries: totalSummaries
      },
      recentConsultants,
      recentConsultations,
      recentRecordings,
      consultationsPerMonth: consultationsPerMonth.map(item => ({
        month: formatMonthName(item._id.year, item._id.month),
        count: item.count
      })).reverse(),
      recordingsPerMonth: recordingsPerMonth.map(item => ({
        month: formatMonthName(item._id.year, item._id.month),
        count: item.count
      })).reverse(),
      activeConsultants: activeConsultantsWithNames,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllUsers,
  getAllConsultants,
  createConsultant,
  updateConsultant,
  deleteConsultant,
  getSystemAnalytics,
};
