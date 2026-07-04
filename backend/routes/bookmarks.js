import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  getBookmarks,
  createBookmark,
  updateBookmark,
  deleteBookmark,
  batchDelete,
  batchMove
} from '../controllers/bookmarkController.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', getBookmarks);
router.post('/', createBookmark);
router.put('/:id', updateBookmark);
router.delete('/:id', deleteBookmark);
router.post('/batch/delete', batchDelete);
router.post('/batch/move', batchMove);

export default router;
