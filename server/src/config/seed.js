const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const connectDB = require('./db');
const Exam = require('../models/Exam');

const seedExams = [
  {
    slug: 'upsc-cse',
    name: 'UPSC Civil Services Examination',
    shortName: 'UPSC CSE',
    authority: 'Union Public Service Commission',
    category: 'central-govt',
    description: 'The Civil Services Examination is a nationwide competitive examination conducted by the Union Public Service Commission for recruitment to various Civil Services of the Government of India.',
    active: true
  },
  {
    slug: 'ssc-cgl',
    name: 'Staff Selection Commission - Combined Graduate Level',
    shortName: 'SSC CGL',
    authority: 'Staff Selection Commission',
    category: 'central-govt',
    description: 'SSC CGL is a competitive exam conducted by Staff Selection Commission for recruitment to various posts in ministries, departments, and organizations of the Government of India.',
    active: true
  },
  {
    slug: 'ibps-po',
    name: 'Institute of Banking Personnel Selection - Probationary Officer',
    shortName: 'IBPS PO',
    authority: 'Institute of Banking Personnel Selection',
    category: 'banking',
    description: 'IBPS PO examination is conducted for recruitment of Probationary Officers in various public sector banks in India.',
    active: true
  },
  {
    slug: 'rrb-ntpc',
    name: 'Railway Recruitment Board - Non Technical Popular Categories',
    shortName: 'RRB NTPC',
    authority: 'Railway Recruitment Board',
    category: 'railway',
    description: 'RRB NTPC exam recruits candidates for various posts like Commercial Apprentice, Traffic Apprentice, Accounts Clerk, etc. in Indian Railways.',
    active: true
  },
  {
    slug: 'gate-cs',
    name: 'Graduate Aptitude Test in Engineering - Computer Science',
    shortName: 'GATE CS',
    authority: 'IIT (Rotating)',
    category: 'engineering',
    description: 'GATE is an examination that tests the comprehensive understanding of various undergraduate subjects in Engineering and Science.',
    active: true
  },
  {
    slug: 'cat',
    name: 'Common Admission Test',
    shortName: 'CAT',
    authority: 'Indian Institutes of Management',
    category: 'management',
    description: 'CAT is a computer-based test for admission to graduate management programs at Indian Institutes of Management and other top B-schools.',
    active: true
  }
];

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB for seeding...');

    const existingCount = await Exam.countDocuments();
    if (existingCount > 0) {
      console.log(`Database already has ${existingCount} exams. Skipping seed.`);
      process.exit(0);
    }

    await Exam.insertMany(seedExams);
    console.log(`Successfully seeded ${seedExams.length} exams:`);
    seedExams.forEach(exam => console.log(`  - ${exam.name}`));

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
