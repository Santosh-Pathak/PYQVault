const axios = require('axios');
const cheerio = require('cheerio');
const Paper = require('../models/Paper');
const Exam = require('../models/Exam');
const driveService = require('../services/driveService');

const EXAM_SLUG = 'ssc-cgl';
const EXAM_NAME = 'SSC Combined Graduate Level';
const BASE_URL = 'https://ssc.nic.in';

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const extractYear = (text, url) => {
  const yearMatch = text.match(/20\d{2}/) || url.match(/20\d{2}/);
  return yearMatch ? parseInt(yearMatch[0]) : null;
};

const normalizeUrl = (href, base) => {
  if (!href) return null;
  if (href.startsWith('http')) return href;
  if (href.startsWith('//')) return 'https:' + href;
  return `${base}${href.startsWith('/') ? '' : '/'}${href}`;
};

const scrape = async () => {
  console.log('Starting SSC CGL scraper...');
  
  let exam = await Exam.findOne({ slug: EXAM_SLUG });
  if (!exam) {
    exam = await Exam.create({
      slug: EXAM_SLUG,
      name: EXAM_NAME,
      shortName: 'SSC CGL',
      authority: 'Staff Selection Commission',
      category: 'central-govt',
      description: 'SSC Combined Graduate Level Examination Previous Year Question Papers'
    });
  }

  const url = `${BASE_URL}/Portal/ShowText/TextFile?filename=previousYearPapers&dir=CGL`;
  let found = 0, queued = 0, skipped = 0;

  try {
    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PYQBot/1.0; +https://pyqvault.in)'
      },
      timeout: 30000
    });

    const $ = cheerio.load(data);
    const pdfLinks = [];

    $('a[href$=".pdf"], a[href*="pdf"], a[href*="PreviousYear"]').each((i, el) => {
      const href = $(el).attr('href');
      const text = $(el).text().trim();
      const fullUrl = normalizeUrl(href, BASE_URL);
      
      if (fullUrl && (fullUrl.includes('pdf') || fullUrl.includes('Previous'))) {
        pdfLinks.push({ url: fullUrl, text });
      }
    });

    console.log(`Found ${pdfLinks.length} links on SSC site`);

    for (const link of pdfLinks) {
      try {
        found++;
        const year = extractYear(link.text, link.url);
        
        if (!year) {
          skipped++;
          console.log(`Skipping (no year): ${link.text.substring(0, 50)}`);
          continue;
        }

        const exists = await Paper.findOne({ sourceUrl: link.url });
        if (exists) {
          skipped++;
          console.log(`Skipping (exists): SSC CGL ${year}`);
          continue;
        }

        const pdfResponse = await axios.get(link.url, {
          responseType: 'arraybuffer',
          timeout: 60000,
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PYQBot/1.0)' }
        });

        const buffer = Buffer.from(pdfResponse.data);

        if (buffer.length < 1000) {
          skipped++;
          console.log(`Skipping (too small): SSC CGL ${year}`);
          continue;
        }

        const fileName = `ssc_cgl_${year}_${Date.now()}.pdf`;

        const { fileId, driveLink } = await driveService.uploadFile(
          buffer,
          fileName,
          'application/pdf'
        );

        await Paper.create({
          examSlug: EXAM_SLUG,
          examName: EXAM_NAME,
          year,
          language: 'English',
          fileId,
          driveLink,
          fileName: `SSC_CGL_${year}.pdf`,
          fileSize: buffer.length,
          sourceUrl: link.url,
          status: 'pending',
          autoScraped: true,
          tags: ['ssc', 'cgl', 'tier-1', 'tier-2']
        });

        queued++;
        console.log(`Queued: SSC CGL ${year}`);

        await sleep(2000);
      } catch (error) {
        console.error(`Error processing link: ${error.message}`);
        skipped++;
      }
    }
  } catch (error) {
    console.error('SSC scraper error:', error.message);
    throw error;
  }

  console.log(`SSC scraper complete: found=${found}, queued=${queued}, skipped=${skipped}`);
  return { found, queued, skipped };
};

module.exports = { scrape, EXAM_SLUG };
