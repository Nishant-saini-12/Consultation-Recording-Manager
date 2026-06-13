const mongoose = require('mongoose');

const consultationSchema = new mongoose.Schema(
  {
    clientName: {
      type: String,
      required: [true, 'Please add a client name'],
      trim: true,
    },
    clientPhone: {
      type: String,
      trim: true,
    },
    clientEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    consultationType: {
      type: String,
      required: [true, 'Please add a consultation type'],
      trim: true,
    },
    consultationNotes: {
      type: String,
      default: '',
    },
    consultationDate: {
      type: Date,
      required: [true, 'Please add a consultation date'],
      default: Date.now,
    },
    consultant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: [true, 'Please associate this consultation with an organization'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Consultation', consultationSchema);
