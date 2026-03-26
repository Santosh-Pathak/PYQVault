const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  slug: {
    type: String,
    required: [true, 'Exam slug is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  name: {
    type: String,
    required: [true, 'Exam name is required'],
    trim: true
  },
  shortName: {
    type: String,
    trim: true
  },
  authority: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    enum: ['central-govt', 'railway', 'banking', 'state', 'engineering', 'management'],
    required: [true, 'Category is required']
  },
  description: {
    type: String,
    trim: true
  },
  logoUrl: {
    type: String,
    trim: true
  },
  totalPapers: {
    type: Number,
    default: 0
  },
  active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

examSchema.index({ slug: 1 }, { unique: true });
examSchema.index({ category: 1 });

const Exam = mongoose.model('Exam', examSchema);

module.exports = Exam;
