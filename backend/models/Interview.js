import mongoose from 'mongoose';

const interviewResponseSchema = new mongoose.Schema({
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true,
  },
  question: {
    type: String,
    required: true,
  },
  answer: {
    type: String,
    default: '',
  },
  score: {
    type: Number,
    default: 0,
    min: 0,
  },
  maxScore: {
    type: Number,
    default: 10,
  },
  feedback: {
    type: String,
    default: '',
  },
  isAnswered: {
    type: Boolean,
    default: false,
  },
});

const interviewSchema = new mongoose.Schema({
  candidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    required: true,
  },
  candidateName: {
    type: String,
    required: true,
  },
  position: {
    type: String,
    required: true,
  },
  interviewDate: {
    type: Date,
    default: Date.now,
  },
  interviewer: {
    type: String,
    default: 'Admin',
  },
  responses: [interviewResponseSchema],
  totalScore: {
    type: Number,
    default: 0,
  },
  maxTotalScore: {
    type: Number,
    default: 0,
  },
  percentage: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['In Progress', 'Completed', 'Cancelled'],
    default: 'In Progress',
  },
  overallFeedback: {
    type: String,
    default: '',
  },
  recommendation: {
    type: String,
    enum: ['Strongly Recommended', 'Recommended', 'Maybe', 'Not Recommended', 'Pending'],
    default: 'Pending',
  },
}, {
  timestamps: true,
});

interviewSchema.pre('save', function(next) {
  if (this.maxTotalScore > 0) {
    this.percentage = ((this.totalScore / this.maxTotalScore) * 100).toFixed(2);
  }
  next();
});

interviewSchema.index({ candidateId: 1 });
interviewSchema.index({ status: 1 });
interviewSchema.index({ percentage: -1 });

const Interview = mongoose.model('Interview', interviewSchema);

export default Interview;