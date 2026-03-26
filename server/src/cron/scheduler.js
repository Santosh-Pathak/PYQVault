const cron = require('node-cron');
const { runAllScrapers } = require('../scrapers');
const { initializeGoogleDrive } = require('../config/googleDrive');
const connectDB = require('../config/db');

const startScheduler = () => {
  initializeGoogleDrive();

  cron.schedule('0 2 * * 0', async () => {
    console.log('Starting scheduled scraper run...');
    
    try {
      await connectDB();
      await runAllScrapers();
    } catch (error) {
      console.error('Scheduled scraper failed:', error);
    }
  }, {
    timezone: 'Asia/Kolkata'
  });

  console.log('Cron scheduler initialized - Scrapers run every Sunday at 2:00 AM IST');
};

module.exports = { startScheduler };
