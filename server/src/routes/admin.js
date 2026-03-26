const express = require('express');
const router = express.Router();
const multer = require('multer');
const adminPaperController = require('../controllers/adminController');
const scraperController = require('../controllers/scraperController');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');
const { body } = require('express-validator');

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

router.use(authMiddleware);

router.post(
  '/papers/upload',
  upload.single('file'),
  [
    body('examSlug').notEmpty().withMessage('Exam slug is required'),
    body('year').isInt({ min: 1990, max: 2030 }).withMessage('Valid year is required')
  ],
  validate,
  adminPaperController.uploadPaper
);

router.get('/papers/pending', adminPaperController.getPendingPapers);

router.patch(
  '/papers/:id',
  [
    body('status').optional().isIn(['pending', 'approved', 'rejected']).withMessage('Invalid status')
  ],
  validate,
  adminPaperController.updatePaper
);

router.delete('/papers/:id', adminPaperController.deletePaper);

router.get('/stats', adminPaperController.getStats);

router.post(
  '/exams',
  [
    body('slug').notEmpty().withMessage('Slug is required'),
    body('name').notEmpty().withMessage('Name is required'),
    body('category').isIn(['central-govt', 'railway', 'banking', 'state', 'engineering', 'management'])
      .withMessage('Invalid category')
  ],
  validate,
  adminPaperController.createExam
);

router.patch('/exams/:id', adminPaperController.updateExam);

router.post('/scrape/run', scraperController.runScrapers);

module.exports = router;
