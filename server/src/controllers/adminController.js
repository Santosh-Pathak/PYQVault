const Paper = require('../models/Paper');
const Exam = require('../models/Exam');
const driveService = require('../services/driveService');

const adminPaperController = {
  async uploadPaper(req, res, next) {
    try {
      const { examSlug, year, shift, subject, language = 'English', tags } = req.body;
      const file = req.file;

      if (!file) {
        return res.status(400).json({
          success: false,
          error: 'PDF file is required'
        });
      }

      if (!examSlug || !year) {
        return res.status(400).json({
          success: false,
          error: 'Exam slug and year are required'
        });
      }

      const exam = await Exam.findOne({ slug: examSlug });
      if (!exam) {
        return res.status(404).json({
          success: false,
          error: 'Exam not found'
        });
      }

      const fileName = `${examSlug}_${year}_${Date.now()}.pdf`;
      
      const { fileId, driveLink, size } = await driveService.uploadFile(
        file.buffer,
        fileName,
        file.mimetype
      );

      const paper = await Paper.create({
        examSlug,
        examName: exam.name,
        year: parseInt(year),
        shift: shift || null,
        subject: subject || null,
        language,
        fileId,
        driveLink,
        fileName: file.originalname,
        fileSize: size,
        status: 'pending',
        tags: tags ? tags.split(',').map(t => t.trim()) : []
      });

      res.status(201).json({
        success: true,
        data: paper,
        message: 'Paper uploaded successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  async getPendingPapers(req, res, next) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      // UI reuses this endpoint for multiple statuses.
      // - pending (default): pending review queue
      // - approved/rejected: admin moderation history
      // - all: everything
      const status = (req.query.status || 'pending').toString();
      const filter = status === 'all' ? {} : { status };

      const [papers, total] = await Promise.all([
        Paper.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(parseInt(limit)),
        Paper.countDocuments(filter)
      ]);

      res.json({
        success: true,
        data: papers,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      next(error);
    }
  },

  async updatePaper(req, res, next) {
    try {
      const { id } = req.params;
      const { status, year, shift, subject, language, tags } = req.body;

      const paper = await Paper.findById(id);
      if (!paper) {
        return res.status(404).json({
          success: false,
          error: 'Paper not found'
        });
      }

      if (status) {
        paper.status = status;
        if (status === 'approved') {
          paper.approvedAt = new Date();
        }
      }
      if (year !== undefined) paper.year = parseInt(year);
      if (shift !== undefined) paper.shift = shift;
      if (subject !== undefined) paper.subject = subject;
      if (language) paper.language = language;
      if (tags) paper.tags = tags.split(',').map(t => t.trim());

      await paper.save();

      res.json({
        success: true,
        data: paper,
        message: 'Paper updated successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  async deletePaper(req, res, next) {
    try {
      const { id } = req.params;

      const paper = await Paper.findById(id);
      if (!paper) {
        return res.status(404).json({
          success: false,
          error: 'Paper not found'
        });
      }

      try {
        await driveService.deleteFile(paper.fileId);
      } catch (driveError) {
        console.warn('Could not delete from Drive:', driveError.message);
      }

      await Paper.findByIdAndDelete(id);

      res.json({
        success: true,
        message: 'Paper deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  async getStats(req, res, next) {
    try {
      const [totalPapers, pendingCount, approvedCount, rejectedCount] = await Promise.all([
        Paper.countDocuments(),
        Paper.countDocuments({ status: 'pending' }),
        Paper.countDocuments({ status: 'approved' }),
        Paper.countDocuments({ status: 'rejected' })
      ]);

      const examBreakdown = await Paper.aggregate([
        { $group: { _id: '$examSlug', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]);

      const exams = await Exam.find({ active: true }).select('slug name');
      const examMap = new Map(exams.map(e => [e.slug, e.name]));

      const breakdown = examBreakdown.map(item => ({
        examSlug: item._id,
        examName: examMap.get(item._id) || item._id,
        count: item.count
      }));

      res.json({
        success: true,
        data: {
          totalPapers,
          pendingCount,
          approvedCount,
          rejectedCount,
          examBreakdown: breakdown
        }
      });
    } catch (error) {
      next(error);
    }
  },

  async createExam(req, res, next) {
    try {
      const { slug, name, shortName, authority, category, description, logoUrl } = req.body;

      if (!slug || !name || !category) {
        return res.status(400).json({
          success: false,
          error: 'Slug, name, and category are required'
        });
      }

      const existing = await Exam.findOne({ slug });
      if (existing) {
        return res.status(400).json({
          success: false,
          error: 'Exam with this slug already exists'
        });
      }

      const exam = await Exam.create({
        slug: slug.toLowerCase(),
        name,
        shortName,
        authority,
        category,
        description,
        logoUrl
      });

      res.status(201).json({
        success: true,
        data: exam,
        message: 'Exam created successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  async updateExam(req, res, next) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const exam = await Exam.findById(id);
      if (!exam) {
        return res.status(404).json({
          success: false,
          error: 'Exam not found'
        });
      }

      Object.assign(exam, updates);
      await exam.save();

      res.json({
        success: true,
        data: exam,
        message: 'Exam updated successfully'
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = adminPaperController;
