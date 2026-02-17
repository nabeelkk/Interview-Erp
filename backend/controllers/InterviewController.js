import Interview from '../models/Interview.js';
import Candidate from '../models/Candidate.js';
import Question from '../models/Question.js';

export const getAllInterviews = async (req, res) => {
  try {
    const { status, candidateId } = req.query;
    
    let filter = {};
    if (status) filter.status = status;
    if (candidateId) filter.candidateId = candidateId;
    
    const interviews = await Interview.find(filter)
      .populate('candidateId', 'name email position')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: interviews.length,
      data: interviews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching interviews',
      error: error.message,
    });
  }
};

export const getInterviewById = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id)
      .populate('candidateId', 'name email position phone experience');
    
    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found',
      });
    }
    
    res.json({
      success: true,
      data: interview,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching interview',
      error: error.message,
    });
  }
};

export const createInterview = async (req, res) => {
  try {
    const { candidateId, questionIds, interviewer } = req.body;
    
    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found',
      });
    }
    
    const questions = await Question.find({ _id: { $in: questionIds } });
    if (questions.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No questions found',
      });
    }
    
    const responses = questions.map(q => ({
      questionId: q._id,
      question: q.question,
      maxScore: q.maxScore,
      score: 0,
      answer: '',
      feedback: '',
      isAnswered: false,
    }));
    
    const maxTotalScore = questions.reduce((sum, q) => sum + q.maxScore, 0);
    
    const interview = await Interview.create({
      candidateId,
      candidateName: candidate.name,
      position: candidate.position,
      interviewer: interviewer || 'Admin',
      responses,
      maxTotalScore,
      totalScore: 0,
      percentage: 0,
      status: 'In Progress',
    });
    
    await Candidate.findByIdAndUpdate(candidateId, { status: 'Interviewed' });
    
    res.status(201).json({
      success: true,
      message: 'Interview created successfully',
      data: interview,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error creating interview',
      error: error.message,
    });
  }
};

export const updateInterviewResponse = async (req, res) => {
  try {
    const { interviewId, responseId } = req.params;
    const { answer, score, feedback, isAnswered } = req.body;
    
    const interview = await Interview.findById(interviewId);
    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found',
      });
    }
    
    const response = interview.responses.id(responseId);
    if (!response) {
      return res.status(404).json({
        success: false,
        message: 'Response not found',
      });
    }
    
    if (answer !== undefined) response.answer = answer;
    if (score !== undefined) {
      if (score > response.maxScore) {
        return res.status(400).json({
          success: false,
          message: `Score cannot exceed maximum score of ${response.maxScore}`,
        });
      }
      response.score = score;
    }
    if (feedback !== undefined) response.feedback = feedback;
    if (isAnswered !== undefined) response.isAnswered = isAnswered;
    
    interview.totalScore = interview.responses.reduce((sum, r) => sum + r.score, 0);
    
    await interview.save();
    
    res.json({
      success: true,
      message: 'Response updated successfully',
      data: interview,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error updating response',
      error: error.message,
    });
  }
};

export const completeInterview = async (req, res) => {
  try {
    const { overallFeedback, recommendation } = req.body;
    
    const interview = await Interview.findById(req.params.id);
    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found',
      });
    }
    
    interview.status = 'Completed';
    if (overallFeedback) interview.overallFeedback = overallFeedback;
    if (recommendation) interview.recommendation = recommendation;
    
    await interview.save();
    
    if (recommendation === 'Strongly Recommended' || recommendation === 'Recommended') {
      await Candidate.findByIdAndUpdate(interview.candidateId, { status: 'Selected' });
    } else if (recommendation === 'Not Recommended') {
      await Candidate.findByIdAndUpdate(interview.candidateId, { status: 'Rejected' });
    }
    
    res.json({
      success: true,
      message: 'Interview completed successfully',
      data: interview,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error completing interview',
      error: error.message,
    });
  }
};

export const deleteInterview = async (req, res) => {
  try {
    const interview = await Interview.findByIdAndDelete(req.params.id);
    
    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found',
      });
    }
    
    res.json({
      success: true,
      message: 'Interview deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting interview',
      error: error.message,
    });
  }
};

export const getLeaderboard = async (req, res) => {
  try {
    const { limit = 10, position } = req.query;
    
    let filter = { status: 'Completed' };
    if (position) filter.position = { $regex: position, $options: 'i' };
    
    const topPerformers = await Interview.find(filter)
      .populate('candidateId', 'name email position experience')
      .sort({ percentage: -1, totalScore: -1 })
      .limit(parseInt(limit));
    
    res.json({
      success: true,
      count: topPerformers.length,
      data: topPerformers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching leaderboard',
      error: error.message,
    });
  }
};

export const getInterviewStats = async (req, res) => {
  try {
    const total = await Interview.countDocuments();
    const completed = await Interview.countDocuments({ status: 'Completed' });
    const inProgress = await Interview.countDocuments({ status: 'In Progress' });
    
    const avgScore = await Interview.aggregate([
      { $match: { status: 'Completed' } },
      { $group: { _id: null, avgPercentage: { $avg: '$percentage' } } }
    ]);
    
    const recommendationStats = await Interview.aggregate([
      { $match: { status: 'Completed' } },
      { $group: { _id: '$recommendation', count: { $sum: 1 } } }
    ]);
    
    const recentInterviews = await Interview.find()
      .populate('candidateId', 'name position')
      .sort({ createdAt: -1 })
      .limit(5);
    
    res.json({
      success: true,
      data: {
        total,
        completed,
        inProgress,
        averageScore: avgScore[0]?.avgPercentage?.toFixed(2) || 0,
        byRecommendation: recommendationStats,
        recentInterviews,
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message,
    });
  }
};