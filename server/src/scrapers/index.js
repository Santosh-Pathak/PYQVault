const { scrape: scrapeUPSC } = require('./upsc');
const { scrape: scrapeSSC } = require('./ssc');

const runAllScrapers = async () => {
  console.log('========================================');
  console.log('Starting PYQ Scraper Job');
  console.log(`Time: ${new Date().toISOString()}`);
  console.log('========================================');

  const results = {
    upsc: null,
    ssc: null,
    total: { found: 0, queued: 0, skipped: 0 }
  };

  try {
    console.log('\n--- Scraping UPSC ---');
    results.upsc = await scrapeUPSC();
    results.total.found += results.upsc.found;
    results.total.queued += results.upsc.queued;
    results.total.skipped += results.upsc.skipped;
  } catch (error) {
    console.error('UPSC scraper failed:', error.message);
  }

  try {
    console.log('\n--- Scraping SSC ---');
    results.ssc = await scrapeSSC();
    results.total.found += results.ssc.found;
    results.total.queued += results.ssc.queued;
    results.total.skipped += results.ssc.skipped;
  } catch (error) {
    console.error('SSC scraper failed:', error.message);
  }

  console.log('\n========================================');
  console.log('Scraper Job Complete');
  console.log(`Total found: ${results.total.found}`);
  console.log(`Total queued: ${results.total.queued}`);
  console.log(`Total skipped: ${results.total.skipped}`);
  console.log('========================================\n');

  return results;
};

module.exports = { runAllScrapers };
