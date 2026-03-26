const mongoose = require('mongoose');

const paperSchema = new mongoose.Schema({
  examSlug: {
    type: String,
    required: [true, 'Exam slug is required'],
    lowercase: true,
    trim: true,
    index: true
  },
  examName: {
    type: String,
    required: [true, 'Exam name is required'],
    trim: true
  },
  year: {
    type: Number,
    required: [true, 'Year is required']
  },
  shift: {
    type: String,
    trim: true,
    default: null
  },
  subject: {
    type: String,
    trim: true,
    default: null
  },
  language: {
    type: String,
    default: 'English',
    enum: ['English', 'Hindi', 'Bilingual']
  },
  fileId: {
    type: String,
    required: [true, 'Google Drive file ID is required']
  },
  driveLink: {
    type: String,
    required: [true, 'Google Drive link is required']
  },
  fileName: {
    type: String,
    trim: true
  },
  fileSize: {
    type: Number,
    default: null
  },
  sourceUrl: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  autoScraped: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true
  }],
  approvedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

paperSchema.index({ examSlug: 1, year: -1 });
paperSchema.index({ status: 1 });
paperSchema.index({ sourceUrl: 1 }, { sparse: true });

paperSchema.index({
  examName: 'text',
  subject: 'text',
  tags: 'text'
}, {
  weights: {
    examName: 10,
    subject: 5,
    tags: 3
  },
  name: 'paper_text_search_index'
});

const Paper = mongoose.model('Paper', paperSchema);

module.exports = Paper;
