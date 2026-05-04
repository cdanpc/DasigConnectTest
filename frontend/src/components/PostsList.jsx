import { useState, useEffect } from 'react';
import { postsApi } from '../api/client';

function PostsList() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPosts = async () => {
    try {
      const res = await postsApi.list();
      setPosts(res.data);
    } catch (err) {
      setError('Failed to load posts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleDelete = async (post) => {
    if (!confirm(`Delete this ${post.status.toLowerCase()} post?`)) return;
    try {
      await postsApi.delete(post.id);
      setPosts(prev => prev.filter(p => p.id !== post.id));
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed.');
    }
  };

  const formatDate = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('en-PH', { timeZone: 'Asia/Manila' });
  };

  if (loading) return <div className="panel"><p className="empty-state">Loading...</p></div>;
  if (error)   return <div className="panel"><p className="error-msg">{error}</p></div>;

  return (
    <div className="panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2>Posts ({posts.length})</h2>
        <button className="btn btn-secondary" onClick={() => { setLoading(true); fetchPosts(); }}>
          Refresh
        </button>
      </div>

      {posts.length === 0 ? (
        <p className="empty-state">No posts yet. Select a photo and click "Use in New Post".</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="posts-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Caption</th>
                <th>Status</th>
                <th>Scheduled For</th>
                <th>Published At</th>
                <th>Error</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {posts.map(post => (
                <tr key={post.id}>
                  <td>
                    {post.asset_url
                      ? <img src={post.asset_url} alt={post.asset_name} style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 4 }} />
                      : <span style={{ color: '#aaa', fontSize: '0.75rem' }}>Deleted</span>
                    }
                  </td>
                  <td style={{ maxWidth: 220 }}>
                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {post.caption}
                    </div>
                    {post.tags?.length > 0 && (
                      <div style={{ fontSize: '0.75rem', color: '#888', marginTop: 2 }}>
                        {post.tags.map(t => `#${t}`).join(' ')}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className={`badge badge-${post.status}`}>{post.status}</span>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDate(post.scheduled_for)}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDate(post.published_at)}</td>
                  <td style={{ maxWidth: 180, fontSize: '0.78rem', color: '#e53e3e' }}>
                    {post.error_message || '—'}
                  </td>
                  <td>
                    {post.status !== 'PUBLISHED' && (
                      <button
                        className="btn btn-danger"
                        style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                        onClick={() => handleDelete(post)}
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default PostsList;
