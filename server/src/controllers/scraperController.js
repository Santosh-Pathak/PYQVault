const { runAllScrapers } = require('../scrapers');

const scraperController = {
  async runScrapers(req, res, next) {
    try {
      console.log('Manual scraper run triggered by admin');
      
      const results = await runAllScrapers();

      res.json({
        success: true,
        data: results,
        message: 'Scrapers completed successfully'
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = scraperController;
