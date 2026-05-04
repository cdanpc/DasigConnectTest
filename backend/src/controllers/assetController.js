const pool = require('../config/db');
const supabase = require('../config/supabase');

// POST /api/assets/upload
exports.uploadAsset = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const { originalname, mimetype, size, buffer } = req.file;
    const ext = originalname.split('.').pop();
    const filename = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;
    const storagePath = `uploads/${filename}`;

    const { error: uploadError } = await supabase.storage
      .from('Media')
      .upload(storagePath, buffer, { contentType: mimetype });

    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage
      .from('Media')
      .getPublicUrl(storagePath);

    const result = await pool.query(
      `INSERT INTO assets (filename, original_name, storage_url, storage_path, mime_type, file_size_bytes)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [filename, originalname, urlData.publicUrl, storagePath, mimetype, size]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: err.message });
  }
};

// GET /api/assets
exports.listAssets = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM assets ORDER BY uploaded_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/assets/:id
exports.getAsset = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM assets WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Asset not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/assets/:id
exports.deleteAsset = async (req, res) => {
  try {
    const asset = await pool.query('SELECT * FROM assets WHERE id = $1', [req.params.id]);
    if (asset.rows.length === 0) return res.status(404).json({ error: 'Asset not found' });

    await supabase.storage.from('Media').remove([asset.rows[0].storage_path]);
    await pool.query('DELETE FROM assets WHERE id = $1', [req.params.id]);

    res.json({ message: 'Asset deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
