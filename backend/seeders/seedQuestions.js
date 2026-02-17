import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Question from '../models/Question.js';
import connectDB from '../config/db.js';

dotenv.config();

const sampleQuestions = [
  {
    question: 'Explain the difference between let, const, and var in JavaScript.',
    category: 'Technical',
    difficulty: 'Medium',
    maxScore: 10,
    tags: ['JavaScript', 'Variables', 'ES6'],
  },
  {
    question: 'What is REST API and what are its key principles?',
    category: 'Technical',
    difficulty: 'Medium',
    maxScore: 10,
    tags: ['API', 'REST', 'Web Services'],
  },
  {
    question: 'Explain the concept of closure in JavaScript with an example.',
    category: 'Technical',
    difficulty: 'Hard',
    maxScore: 15,
    tags: ['JavaScript', 'Closure', 'Advanced'],
  },
  {
    question: 'What is the difference between SQL and NoSQL databases?',
    category: 'Technical',
    difficulty: 'Easy',
    maxScore: 8,
    tags: ['Database', 'SQL', 'NoSQL'],
  },
  {
    question: 'Explain the MERN stack and its components.',
    category: 'Technical',
    difficulty: 'Easy',
    maxScore: 8,
    tags: ['MERN', 'Full Stack', 'Web Development'],
  },
  {
    question: 'Tell me about a time when you had to work under pressure to meet a deadline.',
    category: 'Behavioral',
    difficulty: 'Medium',
    maxScore: 10,
    tags: ['Time Management', 'Pressure', 'Deadline'],
  },
  {
    question: 'Describe a situation where you had to resolve a conflict with a team member.',
    category: 'Behavioral',
    difficulty: 'Medium',
    maxScore: 10,
    tags: ['Conflict Resolution', 'Teamwork'],
  },
  {
    question: 'Give an example of a challenging project you worked on and how you overcame obstacles.',
    category: 'Behavioral',
    difficulty: 'Hard',
    maxScore: 12,
    tags: ['Problem Solving', 'Challenges', 'Projects'],
  },
  {
    question: 'How would you handle a situation where a client is unhappy with the project delivery?',
    category: 'Situational',
    difficulty: 'Medium',
    maxScore: 10,
    tags: ['Client Management', 'Communication'],
  },
  {
    question: 'What would you do if you discovered a critical bug in production just before a major release?',
    category: 'Situational',
    difficulty: 'Hard',
    maxScore: 12,
    tags: ['Crisis Management', 'Decision Making'],
  },
  {
    question: 'Why do you want to work for our company?',
    category: 'General',
    difficulty: 'Easy',
    maxScore: 8,
    tags: ['Motivation', 'Company Culture'],
  },
  {
    question: 'Where do you see yourself in 5 years?',
    category: 'General',
    difficulty: 'Easy',
    maxScore: 8,
    tags: ['Career Goals', 'Vision'],
  },
  {
    question: 'What are your greatest strengths and weaknesses?',
    category: 'General',
    difficulty: 'Medium',
    maxScore: 10,
    tags: ['Self Awareness', 'Personal Development'],
  },
  {
    question: 'What is your expected salary range?',
    category: 'HR',
    difficulty: 'Easy',
    maxScore: 5,
    tags: ['Compensation', 'Expectations'],
  },
  {
    question: 'How soon can you join if selected?',
    category: 'HR',
    difficulty: 'Easy',
    maxScore: 5,
    tags: ['Availability', 'Notice Period'],
  },
];

const seedQuestions = async () => {
  try {
    await connectDB();
    
    await Question.deleteMany({});
    console.log('🗑️  Cleared existing questions');
    
    await Question.insertMany(sampleQuestions);
    console.log('✅ Sample questions seeded successfully!');
    console.log(`📝 Total questions added: ${sampleQuestions.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding questions:', error);
    process.exit(1);
  }
};

seedQuestions();