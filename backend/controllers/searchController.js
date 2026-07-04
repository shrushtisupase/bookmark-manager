import { query } from '../config/database.js';

export const search = async (req, res) => {
  try {
    const { q, tags, folderId } = req.query;

    if (!q && !tags) {
      return res.status(400).json({ error: 'Search query or tags required' });
    }

    let queryText = `
      SELECT DISTINCT b.*, 
        COALESCE(json_agg(json_build_object('id', t.id, 'name', t.name)) 
          FILTER (WHERE t.id IS NOT NULL), '[]') as tags
      FROM bookmarks b
      LEFT JOIN bookmarks_tags bt ON b.id = bt.bookmark_id
      LEFT JOIN tags t ON bt.tag_id = t.id
      WHERE b.user_id = $1
    `;
    const params = [req.userId];
    let paramCount = 1;

    if (q) {
      paramCount++;
      queryText += ` AND (
        b.title ILIKE $${paramCount} OR 
        b.description ILIKE $${paramCount} OR 
        b.url ILIKE $${paramCount}
      )`;
      params.push(`%${q}%`);
    }

    if (tags) {
      paramCount++;
      const tagArray = tags.split(',').map(t => t.trim().toLowerCase());
      queryText += ` AND t.name = ANY($${paramCount})`;
      params.push(tagArray);
    }

    if (folderId) {
      paramCount++;
      queryText += ` AND b.folder_id = $${paramCount}`;
      params.push(folderId);
    }

    queryText += ' GROUP BY b.id ORDER BY b.updated_at DESC';

    const result = await query(queryText, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
};
