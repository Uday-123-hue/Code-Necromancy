import React, { useState, useEffect } from 'react';
import axios from 'axios';
import UploadForm from './components/UploadForm';

function App() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = () => {
    axios.get('http://localhost:5001/api/projects/search')
      .then(res => {
        setProjects(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching projects:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleDownload = async (id) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/projects/download/${id}`);
      window.open(res.data.downloadUrl, '_blank');
    } catch (error) {
      alert('Download failed');
    }
  };

  return (
    <div className="min-h-screen bg-dark">
      <header className="border-b border-purple-500/20 py-4">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-neon">⚰️ Code Necromancy</h1>
          <p className="text-gray-400 text-sm">Graveyard for abandoned projects</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Upload Form */}
        <UploadForm />

        {/* Project Grid */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-white mb-6">🪦 Buried Projects</h2>
          
          {loading ? (
            <div className="text-center text-gray-400">🪦 Digging up projects...</div>
          ) : projects.length === 0 ? (
            <div className="text-center text-gray-400">No projects buried yet. Be the first!</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <div key={project._id} className="bg-gray-800/50 rounded-xl p-6 border border-gray-700 hover:border-purple-500 transition project-card">
                  <h3 className="text-xl font-bold text-white">{project.title}</h3>
                  <p className="text-gray-400 mt-2 line-clamp-3">{project.description}</p>
                  
                  <div className="mt-3 flex flex-wrap gap-2">
                    {project.techStack?.map(tech => (
                      <span key={tech} className="text-xs px-2 py-1 bg-purple-500/20 text-purple-300 rounded-full">
                        {tech}
                      </span>
                    ))}
                  </div>

                  {project.reasonAbandoned && (
                    <p className="mt-3 text-sm text-gray-500 italic">💀 {project.reasonAbandoned}</p>
                  )}

                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs text-gray-500">by {project.uploadedBy?.name || 'Anonymous'}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-500">👻 {project.downloads || 0}</span>
                      <button
                        onClick={() => handleDownload(project._id)}
                        className="px-3 py-1 bg-neon/20 text-neon rounded-lg hover:bg-neon hover:text-black transition text-sm"
                      >
                        ⬇️ Download
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;