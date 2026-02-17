import Candidate from '../models/Candidate.js';
import Interview from '../models/Interview.js';

export const getAllCandidates = async (req, res) => {
  try {
    const { status, position, search } = req.query;
    
    let filter = {};
    
    if (status) filter.status = status;
    if (position) filter.position = { $regex: position, $options: 'i' };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { position: { $regex: search, $options: 'i' } }
      ];
    }
    
    const candidates = await Candidate.find(filter).sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: candidates.length,
      data: candidates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching candidates',
      error: error.message,
    });
  }
};

export const getCandidateById = async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    
    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found',
      });
    }
    
    const interviews = await Interview.find({ candidateId: req.params.id })
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: {
        candidate,
        interviews,
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching candidate',
      error: error.message,
    });
  }
};

export const createCandidate = async (req, res) => {
  try {
    const candidate = await Candidate.create(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Candidate created successfully',
      data: candidate,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists',
      });
    }
    res.status(400).json({
      success: false,
      message: 'Error creating candidate',
      error: error.message,
    });
  }
};

export const updateCandidate = async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found',
      });
    }
    
    res.json({
      success: true,
      message: 'Candidate updated successfully',
      data: candidate,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error updating candidate',
      error: error.message,
    });
  }
};

export const deleteCandidate = async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndDelete(req.params.id);
    
    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found',
      });
    }
    
    await Interview.deleteMany({ candidateId: req.params.id });
    
    res.json({
      success: true,
      message: 'Candidate and associated interviews deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting candidate',
      error: error.message,
    });
  }
};

export const getCandidatesStats = async (req, res) => {
  try {
    const total = await Candidate.countDocuments();
    const statusCount = await Candidate.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    
    const positionCount = await Candidate.aggregate([
      { $group: { _id: '$position', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);
    
    res.json({
      success: true,
      data: {
        total,
        byStatus: statusCount,
        topPositions: positionCount,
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