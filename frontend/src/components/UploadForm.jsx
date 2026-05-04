import { useState, useRef } from 'react';
import { assetsApi } from '../api/client';

function UploadForm({ onUploadComplete }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const file = fileInputRef.current?.files[0];
    if (!file) return;

    setError('');
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('photo', file);
      await assetsApi.upload(formData);
      fileInputRef.current.value = '';
      onUploadComplete();
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed. Try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="panel">
      <h2>Upload Photo</h2>
      <form className="upload-form" onSubmit={handleSubmit}>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          ref={fileInputRef}
          required
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={uploading}
        >
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
      </form>
      {error && <p className="error-msg" style={{ marginTop: 8 }}>{error}</p>}
    </div>
  );
}

export default UploadForm;
