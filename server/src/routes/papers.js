const express = require('express');
const router = express.Router();
const paperController = require('../controllers/paperController');

router.get('/search', paperController.searchPapers);
router.get('/:id', paperController.getPaperById);
router.get('/', paperController.getPapers);

module.exports = router;
