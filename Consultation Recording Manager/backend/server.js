const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const User = require('./models/User');
const Organization = require('./models/Organization');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Security Middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: false, // Required to stream local uploaded files on the frontend player
  })
);
app.use(cors());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Reasonable maximum for a developer/testing app
  message: { message: 'Too many requests from this IP, please try again after 15 minutes' },
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve local uploads folder statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/consultations', require('./routes/consultationRoutes'));
app.use('/api/recordings', require('./routes/recordingRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Root path check
app.get('/', (req, res) => {
  res.json({ message: 'Consultation Recording Manager API is running...' });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Seed admin user on startup
const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      let defaultOrg = await Organization.findOne({ name: 'Default Hospital' });
      if (!defaultOrg) {
        defaultOrg = await Organization.create({ name: 'Default Hospital' });
      }
      
      await User.create({
        name: 'System Administrator',
        email: 'admin@recordingmanager.com',
        password: 'adminpassword123',
        role: 'admin',
        organization: defaultOrg._id,
      });
      console.log('--- SEEDING ---');
      console.log('Seeded Admin account: admin@recordingmanager.com / adminpassword123 (Default Hospital)');
      console.log('----------------');
    }
  } catch (error) {
    console.error('Failed to seed admin user:', error);
  }
};

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await seedAdmin();
});
