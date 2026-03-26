const Exam = require('../models/Exam');
const Paper = require('../models/Paper');

const examController = {
  async getAllExams(req, res, next) {
    try {
      const { category, active = 'true' } = req.query;
      
      const filter = {};
      if (category) filter.category = category;
      if (active === 'true') filter.active = true;

      const exams = await Exam.find(filter).sort({ name: 1 });
      
      const examsWithCounts = await Promise.all(
        exams.map(async (exam) => {
          const count = await Paper.countDocuments({ 
            examSlug: exam.slug, 
            status: 'approved' 
          });
          return {
            _id: exam._id,
            slug: exam.slug,
            name: exam.name,
            shortName: exam.shortName,
            authority: exam.authority,
            category: exam.category,
            description: exam.description,
            logoUrl: exam.logoUrl,
            totalPapers: count,
            active: exam.active
          };
        })
      );

      res.json({
        success: true,
        data: examsWithCounts,
        message: `Found ${examsWithCounts.length} exams`
      });
    } catch (error) {
      next(error);
    }
  },

  async getExamBySlug(req, res, next) {
    try {
      const { slug } = req.params;
      
      const exam = await Exam.findOne({ slug, active: true });
      if (!exam) {
        return res.status(404).json({
          success: false,
          error: 'Exam not found'
        });
      }

      const papers = await Paper.find({ 
        examSlug: slug, 
        status: 'approved' 
      }).sort({ year: -1 });

      const years = [...new Set(papers.map(p => p.year))].sort((a, b) => b - a);

      const subjects = [...new Set(papers.filter(p => p.subject).map(p => p.subject))].sort();

      res.json({
        success: true,
        data: {
          exam: {
            _id: exam._id,
            slug: exam.slug,
            name: exam.name,
            shortName: exam.shortName,
            authority: exam.authority,
            category: exam.category,
            description: exam.description,
            logoUrl: exam.logoUrl
          },
          years,
          subjects,
          totalPapers: papers.length
        }
      });
    } catch (error) {
      next(error);
    }
  },

  async getCategories(req, res, next) {
    try {
      const categories = await Exam.distinct('category', { active: true });
      
      const categoryLabels = {
        'central-govt': 'Central Government',
        'railway': 'Railway',
        'banking': 'Banking',
        'state': 'State Government',
        'engineering': 'Engineering',
        'management': 'Management'
      };

      const result = categories.map(cat => ({
        value: cat,
        label: categoryLabels[cat] || cat
      })).sort((a, b) => a.label.localeCompare(b.label));

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = examController;
