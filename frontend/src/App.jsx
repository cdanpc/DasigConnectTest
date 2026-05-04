import { useState } from 'react';
import UploadForm from './components/UploadForm';
import MediaLibrary from './components/MediaLibrary';
import PostsList from './components/PostsList';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('library');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleUploadComplete = () => setRefreshKey(k => k + 1);

  return (
    <div className="app">
      <header className="app-header">
        <h1>DASIGConnect Miniapp</h1>
        <nav className="app-nav">
          <button
            className={activeTab === 'library' ? 'active' : ''}
            onClick={() => setActiveTab('library')}
          >
            Media Library
          </button>
          <button
            className={activeTab === 'posts' ? 'active' : ''}
            onClick={() => setActiveTab('posts')}
          >
            Posts
          </button>
        </nav>
      </header>

      <main className="app-main">
        <UploadForm onUploadComplete={handleUploadComplete} />

        {activeTab === 'library' && (
          <MediaLibrary key={`lib-${refreshKey}`} />
        )}
        {activeTab === 'posts' && (
          <PostsList key={`posts-${refreshKey}`} />
        )}
      </main>
    </div>
  );
}

export default App;
