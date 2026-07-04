import { query } from '../config/database.js';

export const getFolders = async (req, res) => {
  try {
    const result = await query(
      `WITH RECURSIVE folder_tree AS (
        SELECT id, name, parent_folder_id, user_id, created_at, 0 as level
        FROM folders
        WHERE user_id = $1 AND parent_folder_id IS NULL
        
        UNION ALL
        
        SELECT f.id, f.name, f.parent_folder_id, f.user_id, f.created_at, ft.level + 1
        FROM folders f
        INNER JOIN folder_tree ft ON f.parent_folder_id = ft.id
      )
      SELECT * FROM folder_tree ORDER BY level, name`,
      [req.userId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get folders error:', error);
    res.status(500).json({ error: 'Failed to fetch folders' });
  }
};

export const createFolder = async (req, res) => {
  try {
    const { name, parentFolderId } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Folder name is required' });
    }

    const result = await query(
      'INSERT INTO folders (user_id, parent_folder_id, name) VALUES ($1, $2, $3) RETURNING *',
      [req.userId, parentFolderId || null, name]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Folder with this name already exists' });
    }
    console.error('Create folder error:', error);
    res.status(500).json({ error: 'Failed to create folder' });
  }
};

export const updateFolder = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, parentFolderId } = req.body;

    const result = await query(
      `UPDATE folders 
       SET name = COALESCE($1, name),
           parent_folder_id = COALESCE($2, parent_folder_id)
       WHERE id = $3 AND user_id = $4
       RETURNING *`,
      [name, parentFolderId, id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Folder not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update folder error:', error);
    res.status(500).json({ error: 'Failed to update folder' });
  }
};

export const deleteFolder = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(
      'DELETE FROM folders WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Folder not found' });
    }

    res.json({ message: 'Folder deleted successfully' });
  } catch (error) {
    console.error('Delete folder error:', error);
    res.status(500).json({ error: 'Failed to delete folder' });
  }
};
