const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/auth');
const examRoutes = require('./routes/exams');
const paperRoutes = require('./routes/papers');
const adminRoutes = require('./routes/admin');
const Exam = require('./models/Exam');
const fs = require('fs');
const path = require('path');

const app = express();

const seedExams = [
  { slug: 'upsc-cse', name: 'UPSC Civil Services Examination', shortName: 'UPSC CSE', authority: 'Union Public Service Commission', category: 'central-govt', description: 'The Civil Services Examination is a nationwide competitive examination conducted by the Union Public Service Commission for recruitment to various Civil Services of the Government of India.' },
  { slug: 'ssc-cgl', name: 'Staff Selection Commission - Combined Graduate Level', shortName: 'SSC CGL', authority: 'Staff Selection Commission', category: 'central-govt', description: 'SSC CGL is a competitive exam conducted by Staff Selection Commission for recruitment to various posts in ministries, departments, and organizations of the Government of India.' },
  { slug: 'ibps-po', name: 'Institute of Banking Personnel Selection - Probationary Officer', shortName: 'IBPS PO', authority: 'Institute of Banking Personnel Selection', category: 'banking', description: 'IBPS PO examination is conducted for recruitment of Probationary Officers in various public sector banks in India.' },
  { slug: 'rrb-ntpc', name: 'Railway Recruitment Board - Non Technical Popular Categories', shortName: 'RRB NTPC', authority: 'Railway Recruitment Board', category: 'railway', description: 'RRB NTPC exam recruits candidates for various posts in Indian Railways.' },
  { slug: 'gate-cs', name: 'Graduate Aptitude Test in Engineering - Computer Science', shortName: 'GATE CS', authority: 'IIT (Rotating)', category: 'engineering', description: 'GATE is an examination that tests the comprehensive understanding of various undergraduate subjects in Engineering and Science.' },
  { slug: 'cat', name: 'Common Admission Test', shortName: 'CAT', authority: 'Indian Institutes of Management', category: 'management', description: 'CAT is a computer-based test for admission to graduate management programs at Indian Institutes of Management and other top B-schools.' }
];

app.use(helmet());

app.post('/api/seed', async (req, res) => {
  try {
    const count = await Exam.countDocuments();
    if (count > 0) {
      return res.json({ success: true, message: `Database already has ${count} exams` });
    }
    await Exam.insertMany(seedExams);
    res.json({ success: true, message: `Seeded ${seedExams.length} exams` });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
  message: {
    success: false,
    error: 'Too many requests, please try again later'
  }
});
app.use('/api/', limiter);

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'PYQVault API is running', timestamp: new Date() });
});

// Local fallback file serving (used when Google Drive credentials are not configured).
// driveLink for local mode will point here: `${API_PUBLIC_URL}/api/files/:fileId`
app.get('/api/files/:fileId', (req, res) => {
  try {
    const uploadsDir = path.resolve(__dirname, '../../uploads');
    const filePath = path.join(uploadsDir, `${req.params.fileId}.pdf`);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, error: 'File not found' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    fs.createReadStream(filePath).pipe(res);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to serve file' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/papers', paperRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

app.use(errorHandler);

module.exports = app;
