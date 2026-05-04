function AssetCard({ asset, onClick }) {
  return (
    <div className="asset-card" onClick={onClick}>
      <img src={asset.storage_url} alt={asset.original_name} loading="lazy" />
      <div className="asset-card-name">{asset.original_name}</div>
    </div>
  );
}

export default AssetCard;
