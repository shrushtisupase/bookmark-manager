import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { search } from '../controllers/searchController.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', search);

export default router;
