import mongoose from 'mongoose';

const candidateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Candidate name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    // unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
  },
  phone: {
    type: String,
    trim: true,
  },
  position: {
    type: String,
    required: [true, 'Position is required'],
    trim: true,
  },
  experience: {
    type: Number,
    default: 0,
  },
  education: {
    type: String,
    trim: true,
  },
  resume: {
    type: String,
  },
  status: {
    type: String,
    enum: ['Pending', 'Interviewed', 'Selected', 'Rejected'],
    default: 'Pending',
  },
}, {
  timestamps: true,
});

candidateSchema.index({ email: 1 });
candidateSchema.index({ status: 1 });

const Candidate = mongoose.model('Candidate', candidateSchema);

export default Candidate;