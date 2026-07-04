import { query } from '../config/database.js';

export const getBookmarks = async (req, res) => {
  try {
    const { folderId } = req.query;
    let queryText = `
      SELECT b.*, 
        COALESCE(json_agg(json_build_object('id', t.id, 'name', t.name)) 
          FILTER (WHERE t.id IS NOT NULL), '[]') as tags
      FROM bookmarks b
      LEFT JOIN bookmarks_tags bt ON b.id = bt.bookmark_id
      LEFT JOIN tags t ON bt.tag_id = t.id
      WHERE b.user_id = $1
    `;
    const params = [req.userId];

    if (folderId) {
      queryText += ' AND b.folder_id = $2';
      params.push(folderId);
    }

    queryText += ' GROUP BY b.id ORDER BY b.created_at DESC';

    const result = await query(queryText, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get bookmarks error:', error);
    res.status(500).json({ error: 'Failed to fetch bookmarks' });
  }
};

export const createBookmark = async (req, res) => {
  try {
    const { url, title, favicon, description, folderId, tags, isFavorite } = req.body;

    if (!url || !title) {
      return res.status(400).json({ error: 'URL and title are required' });
    }

    // Create bookmark
    const result = await query(
      `INSERT INTO bookmarks (user_id, folder_id, url, title, favicon, description, is_favorite)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [req.userId, folderId || null, url, title, favicon, description, isFavorite || false]
    );

    const bookmark = result.rows[0];

    // Handle tags
    if (tags && tags.length > 0) {
      for (const tagName of tags) {
        // Insert tag if it doesn't exist
        const tagResult = await query(
          'INSERT INTO tags (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name = $1 RETURNING id',
          [tagName.toLowerCase()]
        );
        const tagId = tagResult.rows[0].id;

        // Link bookmark to tag
        await query(
          'INSERT INTO bookmarks_tags (bookmark_id, tag_id) VALUES ($1, $2)',
          [bookmark.id, tagId]
        );
      }
    }

    // Fetch complete bookmark with tags
    const completeBookmark = await query(
      `SELECT b.*, 
        COALESCE(json_agg(json_build_object('id', t.id, 'name', t.name)) 
          FILTER (WHERE t.id IS NOT NULL), '[]') as tags
       FROM bookmarks b
       LEFT JOIN bookmarks_tags bt ON b.id = bt.bookmark_id
       LEFT JOIN tags t ON bt.tag_id = t.id
       WHERE b.id = $1
       GROUP BY b.id`,
      [bookmark.id]
    );

    res.status(201).json(completeBookmark.rows[0]);
  } catch (error) {
    console.error('Create bookmark error:', error);
    res.status(500).json({ error: 'Failed to create bookmark' });
  }
};

export const updateBookmark = async (req, res) => {
  try {
    const { id } = req.params;
    const { url, title, favicon, description, folderId, tags, isFavorite } = req.body;

    // Update bookmark
    const result = await query(
      `UPDATE bookmarks 
       SET url = COALESCE($1, url),
           title = COALESCE($2, title),
           favicon = COALESCE($3, favicon),
           description = COALESCE($4, description),
           folder_id = COALESCE($5, folder_id),
           is_favorite = COALESCE($6, is_favorite)
       WHERE id = $7 AND user_id = $8
       RETURNING *`,
      [url, title, favicon, description, folderId, isFavorite, id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }

    // Update tags if provided
    if (tags) {
      await query('DELETE FROM bookmarks_tags WHERE bookmark_id = $1', [id]);

      for (const tagName of tags) {
        const tagResult = await query(
          'INSERT INTO tags (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name = $1 RETURNING id',
          [tagName.toLowerCase()]
        );
        await query(
          'INSERT INTO bookmarks_tags (bookmark_id, tag_id) VALUES ($1, $2)',
          [id, tagResult.rows[0].id]
        );
      }
    }

    // Fetch complete bookmark
    const completeBookmark = await query(
      `SELECT b.*, 
        COALESCE(json_agg(json_build_object('id', t.id, 'name', t.name)) 
          FILTER (WHERE t.id IS NOT NULL), '[]') as tags
       FROM bookmarks b
       LEFT JOIN bookmarks_tags bt ON b.id = bt.bookmark_id
       LEFT JOIN tags t ON bt.tag_id = t.id
       WHERE b.id = $1
       GROUP BY b.id`,
      [id]
    );

    res.json(completeBookmark.rows[0]);
  } catch (error) {
    console.error('Update bookmark error:', error);
    res.status(500).json({ error: 'Failed to update bookmark' });
  }
};

export const deleteBookmark = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(
      'DELETE FROM bookmarks WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }

    res.json({ message: 'Bookmark deleted successfully' });
  } catch (error) {
    console.error('Delete bookmark error:', error);
    res.status(500).json({ error: 'Failed to delete bookmark' });
  }
};

export const batchDelete = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'Bookmark IDs are required' });
    }

    const result = await query(
      'DELETE FROM bookmarks WHERE id = ANY($1) AND user_id = $2 RETURNING id',
      [ids, req.userId]
    );

    res.json({ deleted: result.rows.length });
  } catch (error) {
    console.error('Batch delete error:', error);
    res.status(500).json({ error: 'Failed to delete bookmarks' });
  }
};

export const batchMove = async (req, res) => {
  try {
    const { ids, folderId } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'Bookmark IDs are required' });
    }

    const result = await query(
      'UPDATE bookmarks SET folder_id = $1 WHERE id = ANY($2) AND user_id = $3 RETURNING id',
      [folderId || null, ids, req.userId]
    );

    res.json({ moved: result.rows.length });
  } catch (error) {
    console.error('Batch move error:', error);
    res.status(500).json({ error: 'Failed to move bookmarks' });
  }
};
