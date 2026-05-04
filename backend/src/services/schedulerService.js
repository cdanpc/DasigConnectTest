const cron = require('node-cron');
const pool = require('../config/db');
const facebookService = require('./facebookService');

const startScheduler = () => {
  cron.schedule('* * * * *', async () => {
    try {
      const result = await pool.query(`
        SELECT p.*, a.storage_url AS asset_url
        FROM posts p
        LEFT JOIN assets a ON p.asset_id = a.id
        WHERE p.status = 'SCHEDULED' AND p.scheduled_for <= NOW()
      `);

      if (result.rows.length === 0) return;

      console.log(`Scheduler: ${result.rows.length} post(s) due for publishing`);

      for (const post of result.rows) {
        try {
          const fbPostId = await facebookService.publishPhotoPost(
            post.asset_url,
            post.caption,
            post.tags || []
          );

          await pool.query(
            `UPDATE posts SET status = 'PUBLISHED', facebook_post_id = $1, published_at = NOW()
             WHERE id = $2`,
            [fbPostId, post.id]
          );

          console.log(`Published post ${post.id} → FB post ${fbPostId}`);
        } catch (err) {
          await pool.query(
            `UPDATE posts SET status = 'FAILED', error_message = $1 WHERE id = $2`,
            [err.message, post.id]
          );
          console.error(`Failed to publish post ${post.id}: ${err.message}`);
        }
      }
    } catch (err) {
      console.error('Scheduler error:', err);
    }
  }, { timezone: 'Asia/Manila' });

  console.log('Scheduler started — checking every minute (Asia/Manila)');
};

module.exports = { startScheduler };
