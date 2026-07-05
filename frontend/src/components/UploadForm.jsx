import React, { useState } from 'react';
import axios from 'axios';

const UploadForm = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    techStack: '',
    reasonAbandoned: '',
    userName: '',
    userEmail: '',
    userGithub: '',
    userLinkedin: ''
  });

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate file type
      if (!selectedFile.name.endsWith('.zip') && selectedFile.type !== 'application/zip') {
        setMessage('⚠️ Please select a valid ZIP file');
        setMessageType('error');
        setFile(null);
        e.target.value = ''; // Reset file input
        return;
      }
      
      // Validate file size (max 50MB)
      if (selectedFile.size > 50 * 1024 * 1024) {
        setMessage('⚠️ File size should be less than 50MB');
        setMessageType('error');
        setFile(null);
        e.target.value = '';
        return;
      }
      
      setFile(selectedFile);
      setMessage('');
      setMessageType('');
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!file) {
      setMessage('⚠️ Please select a ZIP file');
      setMessageType('error');
      return;
    }

    if (!formData.title.trim()) {
      setMessage('⚠️ Please enter project name');
      setMessageType('error');
      return;
    }

    if (!formData.description.trim()) {
      setMessage('⚠️ Please enter project description');
      setMessageType('error');
      return;
    }

    if (!formData.userName.trim()) {
      setMessage('⚠️ Please enter your name');
      setMessageType('error');
      return;
    }

    if (!formData.userEmail.trim()) {
      setMessage('⚠️ Please enter your email');
      setMessageType('error');
      return;
    }

    setUploading(true);
    setMessage('');
    setMessageType('');

    const data = new FormData();
    data.append('file', file);
    data.append('title', formData.title.trim());
    data.append('description', formData.description.trim());
    data.append('techStack', formData.techStack.trim());
    data.append('reasonAbandoned', formData.reasonAbandoned.trim());
    data.append('userName', formData.userName.trim());
    data.append('userEmail', formData.userEmail.trim());
    data.append('userGithub', formData.userGithub.trim());
    data.append('userLinkedin', formData.userLinkedin.trim());

    try {
      const response = await axios.post('http://localhost:5000/api/projects/upload', data, {
        headers: { 
          'Content-Type': 'multipart/form-data' 
        },
        timeout: 60000, // 60 seconds timeout
      });
      
      setMessage('✅ ' + response.data.message);
      setMessageType('success');
      
      // Reset form
      setFile(null);
      setFormData({
        title: '',
        description: '',
        techStack: '',
        reasonAbandoned: '',
        userName: '',
        userEmail: '',
        userGithub: '',
        userLinkedin: ''
      });
      
      // Reset file input
      document.getElementById('fileInput').value = '';
      
      // Refresh project list after 2 seconds
      setTimeout(() => {
        window.location.reload();
      }, 2000);
      
    } catch (error) {
      console.error('Upload error:', error);
      let errorMessage = 'Upload failed';
      
      if (error.response) {
        // Server responded with error
        errorMessage = error.response.data?.message || error.response.statusText || 'Server error';
      } else if (error.request) {
        // No response from server
        errorMessage = 'Server not responding. Make sure backend is running on port 5000';
      } else {
        // Request setup error
        errorMessage = error.message || 'Something went wrong';
      }
      
      setMessage('❌ ' + errorMessage);
      setMessageType('error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-8 bg-gray-900/50 rounded-xl border border-purple-500/20">
      <h2 className="text-2xl font-bold text-white mb-4">🪦 Bury Your Dead Project</h2>
      
      {message && (
        <div className={`p-3 mb-4 rounded-lg ${
          messageType === 'success' 
            ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
            : 'bg-red-500/20 text-red-400 border border-red-500/30'
        }`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* File Upload */}
        <div className="border-2 border-dashed border-purple-500/50 rounded-lg p-6 text-center hover:border-neon transition">
          <input
            id="fileInput"
            type="file"
            accept=".zip"
            onChange={handleFileChange}
            className="w-full cursor-pointer"
          />
          <p className="text-gray-400 text-sm mt-2">
            {file ? `📦 ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)` : 'Select a ZIP file (max 50MB)'}
          </p>
        </div>

        {/* Project Details */}
        <input
          type="text"
          name="title"
          placeholder="Project Name*"
          value={formData.title}
          onChange={handleInputChange}
          className="w-full p-3 bg-gray-800 rounded-lg border border-gray-700 text-white focus:border-neon focus:outline-none"
          required
        />

        <textarea
          name="description"
          placeholder="What did this project do?*"
          value={formData.description}
          onChange={handleInputChange}
          className="w-full p-3 bg-gray-800 rounded-lg border border-gray-700 text-white focus:border-neon focus:outline-none h-24"
          required
        />

        <input
          type="text"
          name="techStack"
          placeholder="Tech Stack (React, Node, Python - comma separated)"
          value={formData.techStack}
          onChange={handleInputChange}
          className="w-full p-3 bg-gray-800 rounded-lg border border-gray-700 text-white focus:border-neon focus:outline-none"
        />

        <input
          type="text"
          name="reasonAbandoned"
          placeholder="Why did you abandon it? (optional)"
          value={formData.reasonAbandoned}
          onChange={handleInputChange}
          className="w-full p-3 bg-gray-800 rounded-lg border border-gray-700 text-white focus:border-neon focus:outline-none"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            name="userName"
            placeholder="Your Name*"
            value={formData.userName}
            onChange={handleInputChange}
            className="p-3 bg-gray-800 rounded-lg border border-gray-700 text-white focus:border-neon focus:outline-none"
            required
          />
          <input
            type="email"
            name="userEmail"
            placeholder="Your Email*"
            value={formData.userEmail}
            onChange={handleInputChange}
            className="p-3 bg-gray-800 rounded-lg border border-gray-700 text-white focus:border-neon focus:outline-none"
            required
          />
          <input
            type="text"
            name="userGithub"
            placeholder="GitHub URL (optional)"
            value={formData.userGithub}
            onChange={handleInputChange}
            className="p-3 bg-gray-800 rounded-lg border border-gray-700 text-white focus:border-neon focus:outline-none"
          />
          <input
            type="text"
            name="userLinkedin"
            placeholder="LinkedIn URL (optional)"
            value={formData.userLinkedin}
            onChange={handleInputChange}
            className="p-3 bg-gray-800 rounded-lg border border-gray-700 text-white focus:border-neon focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="w-full py-3 bg-neon text-black font-bold rounded-lg hover:bg-green-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {uploading ? '☠️ Burying...' : '⚰️ Bury This Project'}
        </button>
      </form>
    </div>
  );
};

export default UploadForm;