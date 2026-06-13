const mongoose = require('mongoose');

const recordingSchema = new mongoose.Schema(
  {
    fileName: {
      type: String,
      required: [true, 'Please add a file name'],
      trim: true,
    },
    fileUrl: {
      type: String,
      required: [true, 'Please add a file URL'],
    },
    publicId: {
      type: String,
      default: '',
    },
    fileSize: {
      type: Number,
      required: true,
    },
    fileType: {
      type: String,
      required: true,
      enum: ['audio', 'video'],
    },
    duration: {
      type: Number,
      default: 0, // In seconds
    },
    status: {
      type: String,
      enum: ['uploaded', 'transcribed', 'summarized'],
      default: 'uploaded',
    },
    transcript: {
      type: String,
      default: '',
    },
    summary: {
      keyPoints: {
        type: [String],
        default: [],
      },
      recommendations: {
        type: [String],
        default: [],
      },
      actionItems: {
        type: [String],
        default: [],
      },
      finalNotes: {
        type: String,
        default: '',
      },
    },
    consultation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Consultation',
      required: true,
    },
    consultant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: [true, 'Please associate this recording with an organization'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Recording', recordingSchema);
