import express from 'express';
import {
  createJob,
  updateJob,
  deleteJob,
  getAllJobs,
  getJobById
} from '../controllers/job.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Middleware to check if user is a recruiter
const isRecruiter = (req, res, next) => {
  if (req.user && req.user.role === 'recruiter') {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Recruiter role required.'
    });
  }
};

// Public routes
router.get('/', getAllJobs);
router.get('/:id', getJobById);

// Protected routes (Recruiters only)
router.post('/', protect, isRecruiter, createJob);
router.put('/:id', protect, isRecruiter, updateJob);
router.delete('/:id', protect, isRecruiter, deleteJob);

export default router;