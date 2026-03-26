const Paper = require('../models/Paper');

const paperController = {
  async getPapers(req, res, next) {
    try {
      const { examSlug, year, subject, page = 1, limit = 20 } = req.query;
      
      const filter = { status: 'approved' };
      if (examSlug) filter.examSlug = examSlug;
      if (year) filter.year = parseInt(year);
      if (subject) filter.subject = subject;

      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      const [papers, total] = await Promise.all([
        Paper.find(filter)
          .sort({ year: -1, examSlug: 1 })
          .skip(skip)
          .limit(parseInt(limit)),
        Paper.countDocuments(filter)
      ]);

      const pages = Math.ceil(total / parseInt(limit));

      res.json({
        success: true,
        data: papers,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages
        }
      });
    } catch (error) {
      next(error);
    }
  },

  async searchPapers(req, res, next) {
    try {
      const { q, examSlug, yearFrom, yearTo, page = 1, limit = 20 } = req.query;
      
      const filter = { status: 'approved' };
      
      if (q) {
        filter.$text = { $search: q };
      }
      
      if (examSlug) {
        filter.examSlug = examSlug;
      }
      
      if (yearFrom || yearTo) {
        filter.year = {};
        if (yearFrom) filter.year.$gte = parseInt(yearFrom);
        if (yearTo) filter.year.$lte = parseInt(yearTo);
        if (Object.keys(filter.year).length === 0) delete filter.year;
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      let query = Paper.find(filter);
      
      if (q) {
        query = query.select({ score: { $meta: 'textScore' } })
                     .sort({ score: { $meta: 'textScore' } });
      } else {
        query = query.sort({ year: -1 });
      }

      const [papers, total] = await Promise.all([
        query.skip(skip).limit(parseInt(limit)),
        Paper.countDocuments(filter)
      ]);

      const pages = Math.ceil(total / parseInt(limit));

      res.json({
        success: true,
        data: papers,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages
        }
      });
    } catch (error) {
      next(error);
    }
  },

  async getPaperById(req, res, next) {
    try {
      const { id } = req.params;
      
      const paper = await Paper.findOne({ _id: id, status: 'approved' });
      
      if (!paper) {
        return res.status(404).json({
          success: false,
          error: 'Paper not found'
        });
      }

      res.json({
        success: true,
        data: paper
      });
    } catch (error) {
      if (error.name === 'CastError') {
        return res.status(400).json({
          success: false,
          error: 'Invalid paper ID format'
        });
      }
      next(error);
    }
  }
};

module.exports = paperController;
