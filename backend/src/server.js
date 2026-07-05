import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import projectRoutes from './routes/projectRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/projects', projectRoutes);

// Home route
app.get('/', (req, res) => {
  res.json({ 
    message: '⚰️ Code Necromancy API is running!',
    status: 'Server is alive',
    endpoints: {
      search: '/api/projects/search',
      upload: '/api/projects/upload (POST)',
      download: '/api/projects/download/:id'
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Test API: http://localhost:${PORT}/api/projects/search`);
});