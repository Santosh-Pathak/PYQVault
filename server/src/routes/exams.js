const express = require('express');
const router = express.Router();
const examController = require('../controllers/examController');

router.get('/', examController.getAllExams);
router.get('/categories', examController.getCategories);
router.get('/:slug', examController.getExamBySlug);

module.exports = router;
