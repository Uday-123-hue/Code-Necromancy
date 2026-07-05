import express from 'express';
import multer from 'multer';
import { uploadProjectToDrive } from '../services/driveService.js';

const router = express.Router();

// Configure multer - IMPORTANT: memoryStorage use karo
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
});

// Temporary storage for projects
let projects = [
  {
    _id: '1',
    title: 'Sample Dead Project',
    description: 'This is a test project from the graveyard',
    techStack: ['React', 'Node'],
    reasonAbandoned: 'Lost interest',
    uploadedBy: { name: 'Test User', email: 'test@email.com' },
    downloads: 42,
    driveFileUrl: 'https://drive.google.com/sample'
  }
];

// Upload API with Google Drive
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    console.log('📥 Upload request received');
    console.log('📝 Body:', req.body);
    console.log('📁 File:', req.file ? req.file.originalname : 'No file');
    console.log('📊 File size:', req.file ? req.file.size : 0);

    const { title, description, techStack, reasonAbandoned, userName, userEmail, userGithub, userLinkedin } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    // Check if file buffer exists
    if (!file.buffer || file.buffer.length === 0) {
      return res.status(400).json({ success: false, message: 'File is empty or corrupted' });
    }

    if (!title || !description || !userName || !userEmail) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields: title, description, userName, userEmail' 
      });
    }

    console.log('📦 Uploading project:', title);
    console.log('📊 File buffer size:', file.buffer.length);

    // Google Drive upload
    let driveResult;
    try {
      driveResult = await uploadProjectToDrive(
        file.buffer,
        file.originalname,
        title
      );
    } catch (driveError) {
      console.error('Drive upload failed:', driveError);
      return res.status(500).json({ 
        success: false, 
        message: 'Failed to upload to Google Drive: ' + driveError.message 
      });
    }

    // Create project in memory
    const project = {
      _id: 'proj_' + Date.now(),
      title,
      description,
      techStack: techStack ? techStack.split(',').map(t => t.trim()) : [],
      reasonAbandoned: reasonAbandoned || 'No reason provided',
      driveFileId: driveResult.fileId,
      driveFileUrl: driveResult.downloadUrl,
      originalFileName: file.originalname,
      uploadedBy: {
        name: userName || 'Anonymous',
        email: userEmail || 'anonymous@email.com',
        github: userGithub || '',
        linkedin: userLinkedin || ''
      },
      downloads: 0,
      createdAt: new Date()
    };

    projects.push(project);
    console.log('✅ Project saved:', project._id);

    res.status(201).json({
      success: true,
      message: '✅ Project uploaded to Google Drive successfully!',
      project
    });
  } catch (error) {
    console.error('❌ Upload error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Upload failed: ' + error.message 
    });
  }
});

// Download API
router.get('/download/:id', async (req, res) => {
  try {
    const project = projects.find(p => p._id === req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    
    project.downloads += 1;
    res.json({ 
      downloadUrl: project.driveFileUrl,
      message: 'Download URL generated!'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Search API
router.get('/search', async (req, res) => {
  try {
    const { q, tech } = req.query;
    
    let filtered = projects;

    if (q) {
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(q.toLowerCase()) || 
        p.description.toLowerCase().includes(q.toLowerCase())
      );
    }
    
    if (tech) {
      filtered = filtered.filter(p => p.techStack.includes(tech));
    }

    res.json(filtered);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;