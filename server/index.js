require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { startScheduler } = require('./src/cron/scheduler');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    // Start weekly auto-scraping job (when server is running).
    // This is safe even if Google Drive isn't configured (scheduler will just no-op uploads).
    startScheduler();
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`API available at http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
