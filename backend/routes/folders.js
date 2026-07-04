import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  getFolders,
  createFolder,
  updateFolder,
  deleteFolder
} from '../controllers/folderController.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', getFolders);
router.post('/', createFolder);
router.put('/:id', updateFolder);
router.delete('/:id', deleteFolder);

export default router;
