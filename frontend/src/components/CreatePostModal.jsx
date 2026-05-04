import { useState } from 'react';
import { postsApi } from '../api/client';

function CreatePostModal({ asset, onClose, onPostCreated }) {
  const [caption, setCaption] = useState('');
  const [tags, setTags] = useState('');
  const [mode, setMode] = useState('now');
  const [scheduledFor, setScheduledFor] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const parseTags = (raw) =>
    raw.split(',').map(t => t.trim()).filter(Boolean);

  const minDateTime = () => {
    const d = new Date(Date.now() + 2 * 60 * 1000);
    return d.toISOString().slice(0, 16);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!caption.trim()) {
      setError('Caption is required.');
      return;
    }

    if (mode === 'schedule' && !scheduledFor) {
      setError('Please pick a date and time to schedule.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        asset_id: asset.id,
        caption: caption.trim(),
        tags: parseTags(tags)
      };

      if (mode === 'now') {
        await postsApi.postNow(payload);
      } else {
        await postsApi.schedule({
          ...payload,
          scheduled_for: new Date(scheduledFor).toISOString()
        });
      }

      onPostCreated();
    } catch (err) {
      setError(err.response?.data?.details || err.response?.data?.error || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Create Post</h2>

        <img src={asset.storage_url} alt={asset.original_name} />

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label>Caption</label>
            <textarea
              rows={4}
              placeholder="Write your caption..."
              value={caption}
              onChange={e => setCaption(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Tags <span style={{ fontWeight: 400, color: '#888' }}>(comma-separated)</span></label>
            <input
              type="text"
              placeholder="awards, engineering, CITU"
              value={tags}
              onChange={e => setTags(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Publish</label>
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  value="now"
                  checked={mode === 'now'}
                  onChange={() => setMode('now')}
                />
                Post Now
              </label>
              <label>
                <input
                  type="radio"
                  value="schedule"
                  checked={mode === 'schedule'}
                  onChange={() => setMode('schedule')}
                />
                Schedule for Later
              </label>
            </div>
          </div>

          {mode === 'schedule' && (
            <div className="form-group">
              <label>Date &amp; Time (Philippine Time)</label>
              <input
                type="datetime-local"
                min={minDateTime()}
                value={scheduledFor}
                onChange={e => setScheduledFor(e.target.value)}
                required
              />
            </div>
          )}

          {error && <p className="error-msg">{error}</p>}

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? 'Publishing...'
                : mode === 'now' ? 'Post Now' : 'Schedule Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreatePostModal;
