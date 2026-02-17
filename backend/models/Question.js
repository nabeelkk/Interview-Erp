import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true,
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Technical', 'Behavioral', 'Situational', 'General', 'HR'],
    default: 'General',
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium',
  },
  maxScore: {
    type: Number,
    default: 10,
    min: 1,
    max: 100,
  },
  tags: [String],
  isActive: {
    type: Boolean,
    default: true,
  },
  createdBy: {
    type: String,
    default: 'Admin',
  },
}, {
  timestamps: true,
});

questionSchema.index({ category: 1, difficulty: 1, isActive: 1 });

const Question = mongoose.model('Question', questionSchema);

export default Question;