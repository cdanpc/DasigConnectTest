import { useState, useEffect } from 'react';
import { assetsApi } from '../api/client';
import AssetCard from './AssetCard';
import AssetDetailModal from './AssetDetailModal';

function MediaLibrary() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedAsset, setSelectedAsset] = useState(null);

  const fetchAssets = async () => {
    try {
      const res = await assetsApi.list();
      setAssets(res.data);
    } catch (err) {
      setError('Failed to load media library.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const handleDeleted = () => {
    setSelectedAsset(null);
    fetchAssets();
  };

  if (loading) return <div className="panel"><p className="empty-state">Loading...</p></div>;
  if (error)   return <div className="panel"><p className="error-msg">{error}</p></div>;

  return (
    <div className="panel">
      <h2>Media Library ({assets.length})</h2>

      {assets.length === 0 ? (
        <p className="empty-state">No photos yet. Upload one above.</p>
      ) : (
        <div className="media-grid">
          {assets.map(asset => (
            <AssetCard
              key={asset.id}
              asset={asset}
              onClick={() => setSelectedAsset(asset)}
            />
          ))}
        </div>
      )}

      {selectedAsset && (
        <AssetDetailModal
          asset={selectedAsset}
          onClose={() => setSelectedAsset(null)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}

export default MediaLibrary;
