const User = require('../models/User');
const Organization = require('../models/Organization');
const { generateToken } = require('../utils/helpers');

// @desc    Register a new organization and admin
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, confirmPassword, organizationName } = req.body;

    if (!name || !email || !password || !confirmPassword || !organizationName) {
      return res.status(400).json({ message: 'All fields are required, including Organization Name' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const hasNumber = /\d/.test(password);
    if (!hasNumber) {
      return res.status(400).json({ message: 'Password must contain at least one number' });
    }

    // Check if organization already exists
    const orgExists = await Organization.findOne({ name: organizationName });
    if (orgExists) {
      return res.status(400).json({ message: 'Organization already exists with this name' });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Create organization
    const organization = await Organization.create({
      name: organizationName,
    });

    // Create admin user for the organization
    const user = await User.create({
      name,
      email,
      password,
      role: 'admin',
      organization: organization._id,
      status: 'active',
    });

    if (user) {
      return res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organization,
        token: generateToken(user),
      });
    } else {
      return res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (user && (await user.matchPassword(password))) {
      if (user.status === 'disabled') {
        return res.status(403).json({ message: 'Access denied. Account is disabled.' });
      }
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organization,
        token: generateToken(user),
      });
    } else {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('organization', 'name');
    if (user) {
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organization: user.organization,
      });
    } else {
      return res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Profile error:', error);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
};
