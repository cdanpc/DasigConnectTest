import { useState } from 'react';
import { assetsApi } from '../api/client';
import CreatePostModal from './CreatePostModal';

function AssetDetailModal({ asset, onClose, onDeleted }) {
  const [deleting, setDeleting] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    if (!confirm(`Delete "${asset.original_name}"? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await assetsApi.delete(asset.id);
      onDeleted();
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed.');
      setDeleting(false);
    }
  };

  const formatBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (iso) =>
    new Date(iso).toLocaleString('en-PH', { timeZone: 'Asia/Manila' });

  return (
    <>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <h2>{asset.original_name}</h2>

          <img src={asset.storage_url} alt={asset.original_name} />

          <div style={{ fontSize: '0.85rem', color: '#555', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span>Size: {formatBytes(asset.file_size_bytes)}</span>
            <span>Type: {asset.mime_type}</span>
            <span>Uploaded: {formatDate(asset.uploaded_at)}</span>
          </div>

          {error && <p className="error-msg">{error}</p>}

          <div className="modal-actions">
            <button className="btn btn-secondary" onClick={onClose}>Close</button>
            <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
            <button className="btn btn-primary" onClick={() => setShowCreatePost(true)}>
              Use in New Post
            </button>
          </div>
        </div>
      </div>

      {showCreatePost && (
        <CreatePostModal
          asset={asset}
          onClose={() => setShowCreatePost(false)}
          onPostCreated={() => {
            setShowCreatePost(false);
            onClose();
          }}
        />
      )}
    </>
  );
}

export default AssetDetailModal;
