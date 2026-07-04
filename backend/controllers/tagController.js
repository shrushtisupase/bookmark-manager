import { query } from '../config/database.js';

export const getTags = async (req, res) => {
  try {
    const result = await query(
      `SELECT t.*, COUNT(bt.bookmark_id) as bookmark_count
       FROM tags t
       LEFT JOIN bookmarks_tags bt ON t.id = bt.tag_id
       LEFT JOIN bookmarks b ON bt.bookmark_id = b.id AND b.user_id = $1
       GROUP BY t.id
       ORDER BY t.name`,
      [req.userId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get tags error:', error);
    res.status(500).json({ error: 'Failed to fetch tags' });
  }
};

export const createTag = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Tag name is required' });
    }

    const result = await query(
      'INSERT INTO tags (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name = $1 RETURNING *',
      [name.toLowerCase()]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create tag error:', error);
    res.status(500).json({ error: 'Failed to create tag' });
  }
};

export const deleteTag = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query('DELETE FROM tags WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Tag not found' });
    }

    res.json({ message: 'Tag deleted successfully' });
  } catch (error) {
    console.error('Delete tag error:', error);
    res.status(500).json({ error: 'Failed to delete tag' });
  }
};
