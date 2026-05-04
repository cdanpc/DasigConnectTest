const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const ctrl = require('../controllers/assetController');

router.post('/upload', upload.single('photo'), ctrl.uploadAsset);
router.get('/', ctrl.listAssets);
router.get('/:id', ctrl.getAsset);
router.delete('/:id', ctrl.deleteAsset);

module.exports = router;
