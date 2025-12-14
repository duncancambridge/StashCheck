import { Router } from 'express';
import linksRouter from './links';
import authRouter from './auth';
import chefmateRouter from './chefmate';
import { authenticate } from '../middleware/auth';

const router = Router();

// Public Routes
router.use('/auth', authRouter);

// Protected Routes
router.use('/links', authenticate, linksRouter);
router.use('/chefmate', chefmateRouter);

export default router;
