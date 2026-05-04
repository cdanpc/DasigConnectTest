const express = require('express');
const cors = require('cors');
require('dotenv').config();

const assetRoutes = require('./routes/assetRoutes');
const postRoutes = require('./routes/postRoutes');
const { startScheduler } = require('./services/schedulerService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ status: 'DASIGConnect Miniapp API running' }));
app.use('/api/assets', assetRoutes);
app.use('/api/posts', postRoutes);

// Global error handler — catches Multer errors and anything else thrown by middleware
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  startScheduler();
});
