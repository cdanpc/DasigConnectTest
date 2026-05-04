const pool = require('../config/db');
const facebookService = require('../services/facebookService');

// POST /api/posts/now
exports.postNow = async (req, res) => {
  try {
    const { asset_id, caption, tags } = req.body;

    if (!asset_id || !caption) {
      return res.status(400).json({ error: 'asset_id and caption are required' });
    }

    const assetResult = await pool.query('SELECT * FROM assets WHERE id = $1', [asset_id]);
    if (assetResult.rows.length === 0) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    const asset = assetResult.rows[0];

    const postResult = await pool.query(
      `INSERT INTO posts (asset_id, caption, tags, status)
       VALUES ($1, $2, $3, 'DRAFT') RETURNING *`,
      [asset_id, caption, tags || []]
    );
    const post = postResult.rows[0];

    try {
      const fbPostId = await facebookService.publishPhotoPost(asset.storage_url, caption, tags || []);

      const updated = await pool.query(
        `UPDATE posts SET status = 'PUBLISHED', facebook_post_id = $1, published_at = NOW()
         WHERE id = $2 RETURNING *`,
        [fbPostId, post.id]
      );

      res.json(updated.rows[0]);
    } catch (fbError) {
      await pool.query(
        `UPDATE posts SET status = 'FAILED', error_message = $1 WHERE id = $2`,
        [fbError.message, post.id]
      );
      res.status(502).json({ error: 'Facebook publishing failed', details: fbError.message });
    }
  } catch (err) {
    console.error('postNow error:', err);
    res.status(500).json({ error: err.message });
  }
};

// POST /api/posts/schedule
exports.schedulePost = async (req, res) => {
  try {
    const { asset_id, caption, tags, scheduled_for } = req.body;

    if (!asset_id || !caption || !scheduled_for) {
      return res.status(400).json({ error: 'asset_id, caption, and scheduled_for are required' });
    }

    if (new Date(scheduled_for) <= new Date()) {
      return res.status(400).json({ error: 'scheduled_for must be a future date and time' });
    }

    const assetResult = await pool.query('SELECT id FROM assets WHERE id = $1', [asset_id]);
    if (assetResult.rows.length === 0) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    const result = await pool.query(
      `INSERT INTO posts (asset_id, caption, tags, scheduled_for, status)
       VALUES ($1, $2, $3, $4, 'SCHEDULED') RETURNING *`,
      [asset_id, caption, tags || [], scheduled_for]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/posts
exports.listPosts = async (req, res) => {
  try {
    const { status } = req.query;
    const params = [];
    let where = '';

    if (status) {
      params.push(status.toUpperCase());
      where = `WHERE p.status = $1`;
    }

    const result = await pool.query(
      `SELECT p.*, a.storage_url AS asset_url, a.original_name AS asset_name
       FROM posts p
       LEFT JOIN assets a ON p.asset_id = a.id
       ${where}
       ORDER BY p.created_at DESC`,
      params
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/posts/:id
exports.deletePost = async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM posts WHERE id = $1 AND status != 'PUBLISHED' RETURNING *`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Post not found or cannot delete a published post' });
    }

    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
