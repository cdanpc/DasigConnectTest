const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/postController');

router.post('/now', ctrl.postNow);
router.post('/schedule', ctrl.schedulePost);
router.get('/', ctrl.listPosts);
router.delete('/:id', ctrl.deletePost);

module.exports = router;
