import express from 'express';
import {
  getAllInterviews,
  getInterviewById,
  createInterview,
  updateInterviewResponse,
  completeInterview,
  deleteInterview,
  getLeaderboard,
  getInterviewStats,
} from '../controllers/InterviewController.js';

const router = express.Router();

router.get('/stats', getInterviewStats);
router.get('/leaderboard', getLeaderboard);
router.get('/', getAllInterviews);
router.get('/:id', getInterviewById);
router.post('/', createInterview);
router.put('/:interviewId/responses/:responseId', updateInterviewResponse);
router.put('/:id/complete', completeInterview);
router.delete('/:id', deleteInterview);

export default router;