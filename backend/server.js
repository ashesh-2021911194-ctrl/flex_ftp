const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const { promisify } = require('util');
const app = express();
//const app = express();
//const PORT = process.env.PORT || 5000;
const JWT_SECRET = 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json());


// In-memory users array
const users = [
  {
    id: 1,
    username: 'admin',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin'
  },
  {
    id: 2,
    username: 'testuser',
    password: bcrypt.hashSync('123456', 10),
    role: 'user'
  },
  {
    id: 3,
    username: 'demo_user',
    password: bcrypt.hashSync('password123', 10),
    role: 'user'
  },
  {
    id: 4,
    username: 'demo_admin',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin'
  }
];

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Initialize folder structure - MAKE SURE THIS RUNS ON SERVER START
const initializeFolders = async () => {
  const basePath = path.join(__dirname, 'files');
  const folders = ['movies', 'music', 'books'];
  
  try {
    console.log('Initializing folder structure...');
    
    // Create base files directory
    await fs.mkdir(basePath, { recursive: true });
    console.log('Created base directory:', basePath);
    
    // Create category folders and subfolders
    for (const folder of folders) {
      const folderPath = path.join(basePath, folder);
      await fs.mkdir(folderPath, { recursive: true });
      console.log('Created folder:', folderPath);
      
      // Create subfolders based on category
      let subfolders = [];
      switch (folder) {
        case 'movies':
          subfolders = ['Hollywood', 'Bollywood', 'Action', 'Comedy'];
          break;
        case 'music':
          subfolders = ['Pop', 'Classical', 'Rock', 'Jazz'];
          break;
        case 'books':
          subfolders = ['Fiction', 'Non-Fiction', 'Science', 'History'];
          break;
      }
      
      for (const subfolder of subfolders) {
        const subfolderPath = path.join(folderPath, subfolder);
        await fs.mkdir(subfolderPath, { recursive: true });
        console.log('Created subfolder:', subfolderPath);
      }
    }
    
    console.log('Folder structure initialized successfully');
  } catch (error) {
    console.error('Error initializing folders:', error);
  }
};

// Helper function to get file info
const getFileInfo = async (filePath) => {
  try {
    const stats = await fs.stat(filePath);
    const fileName = path.basename(filePath);
    const ext = path.extname(fileName).toLowerCase();
    
    let type = 'unknown';
    if (['.mp4', '.mkv', '.avi', '.mov'].includes(ext)) type = 'video';
    else if (['.mp3', '.wav', '.flac', '.m4a'].includes(ext)) type = 'audio';
    else if (['.pdf'].includes(ext)) type = 'pdf';
    else if (['.epub', '.mobi'].includes(ext)) type = 'epub';
    
    return {
      name: fileName,
      type,
      size: formatFileSize(stats.size),
      sizeBytes: stats.size,
      path: filePath,
      modified: stats.mtime
    };
  } catch (error) {
    return null;
  }
};

// Helper function to format file size
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Helper function to scan directory
const scanDirectory = async (dirPath) => {
  try {
    const items = await fs.readdir(dirPath);
    const result = [];
    
    for (const item of items) {
      const itemPath = path.join(dirPath, item);
      const stats = await fs.stat(itemPath);
      
      if (stats.isDirectory()) {
        // It's a subdirectory
        const files = await fs.readdir(itemPath);
        const fileInfos = [];
        
        for (const file of files) {
          const filePath = path.join(itemPath, file);
          const fileStats = await fs.stat(filePath);
          
          if (fileStats.isFile()) {
            const fileInfo = await getFileInfo(filePath);
            if (fileInfo) {
              fileInfos.push(fileInfo);
            }
          }
        }
        
        result.push({
          label: item,
          files: fileInfos
        });
      }
    }
    
    return result;
  } catch (error) {
    console.error('Error scanning directory:', error);
    return [];
  }
};

initializeFolders();

// Routes

// Login route
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  
  const user = users.find(u => u.username === username);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
  
  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role
    }
  });
});

// Get user profile
app.get('/api/profile', authenticateToken, (req, res) => {
  res.json(req.user);
});

app.get('/api/files/:category', async (req, res) => {
  const { category } = req.params;
  const validCategories = ['movies', 'music', 'books'];
  
  if (!validCategories.includes(category)) {
    return res.status(400).json({ message: 'Invalid category' });
  }
  
  try {
    const categoryPath = path.join(__dirname, 'files', category);
    const subsections = await scanDirectory(categoryPath);
    
    // CHANGED: Return the format your frontend expects
    res.json({
      subsections  // This matches what your frontend looks for
    });
  } catch (error) {
    console.error('Error getting files:', error);
    res.status(500).json({ message: 'Error retrieving files' });
  }
});


// Add this route to your backend server (after your existing routes)

// Get subfolders for a category
app.get('/api/subfolders/:category', authenticateToken, async (req, res) => {
  const { category } = req.params;
  const validCategories = ['movies', 'music', 'books'];
  
  if (!validCategories.includes(category)) {
    return res.status(400).json({ message: 'Invalid category' });
  }
  
  try {
    const categoryPath = path.join(__dirname, 'files', category);
    
    // Check if category directory exists
    try {
      await fs.access(categoryPath);
    } catch (error) {
      console.log(`Category directory ${categoryPath} does not exist, creating it...`);
      await fs.mkdir(categoryPath, { recursive: true });
    }
    
    // Read directory contents
    const items = await fs.readdir(categoryPath);
    const subfolders = [];
    
    // Filter only directories (subfolders)
    for (const item of items) {
      const itemPath = path.join(categoryPath, item);
      const stats = await fs.stat(itemPath);
      
      if (stats.isDirectory()) {
        subfolders.push(item);
      }
    }
    
    console.log(`Found ${subfolders.length} subfolders in ${category}:`, subfolders);
    res.json(subfolders);
    
  } catch (error) {
    console.error('Error getting subfolders:', error);
    res.status(500).json({ message: 'Error retrieving subfolders' });
  }
});

// Fixed Stream file endpoint
app.get('/api/stream/:category/:subfolder/:filename', authenticateToken, (req, res) => {
  const { category, subfolder, filename } = req.params;
  const filePath = path.join(__dirname, 'files', category, subfolder, filename);
  
  // Check if file exists
  if (!fsSync.existsSync(filePath)) {
    return res.status(404).json({ message: 'File not found' });
  }
  
  try {
    const stat = fsSync.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;
    
    // Set CORS headers if needed
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    res.setHeader('Access-Control-Allow-Headers', 'Range');
    
    if (range) {
      // Handle range requests for video streaming
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = (end - start) + 1;
      
      // Validate range
      if (start >= fileSize || end >= fileSize || start > end) {
        res.writeHead(416, {
          'Content-Range': `bytes */${fileSize}`
        });
        return res.end();
      }
      
      const file = fsSync.createReadStream(filePath, { start, end });
      const head = {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': getContentType(filename),
        'Cache-Control': 'no-cache'
      };
      res.writeHead(206, head);
      
      file.on('error', (err) => {
        console.error('Stream error:', err);
        res.destroy();
      });
      
      file.pipe(res);
    } else {
      // Regular streaming
      const head = {
        'Content-Length': fileSize,
        'Content-Type': getContentType(filename),
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'no-cache'
      };
      res.writeHead(200, head);
      
      const stream = fsSync.createReadStream(filePath);
      stream.on('error', (err) => {
        console.error('Stream error:', err);
        res.destroy();
      });
      
      stream.pipe(res);
    }
  } catch (error) {
    console.error('File streaming error:', error);
    res.status(500).json({ message: 'Error streaming file' });
  }
});


const activeDownloads = new Map();
console.log('Server starting... activeDownloads Map initialized');


app.post('/api/download/:category/:subfolder/:filename', authenticateToken, (req, res) => {
  const { category, subfolder, filename } = req.params;
  const filePath = path.join(__dirname, 'files', category, subfolder, filename);
  const downloadId = `${req.user.id}-${Date.now()}`;
  
  // Check if file exists
  if (!fsSync.existsSync(filePath)) {
    return res.status(404).json({ message: 'File not found' });
  }
  
  const stats = fsSync.statSync(filePath);
  const fileSize = stats.size;
  
  // Store download info with initial progress
  activeDownloads.set(downloadId, {
    id: downloadId,
    filename,
    fileSize,
    downloaded: 0,
    progress: 0,
    status: 'pending',
    startTime: Date.now(),
    paused: false,
    protocol: 'http',
    speed: '0 B/s',
    category,
    subfolder,
    filePath
  });
  
  console.log(`Created download entry: ${downloadId} for file: ${filename}`);
  
  // Return download info to frontend
  res.json({
    downloadId,
    filename,
    fileSize,
    message: 'Download initiated'
  });
});

// 2. Actual file download endpoint - this streams the file
app.get('/api/download-file/:downloadId', authenticateToken, (req, res) => {
  const { downloadId } = req.params;
  const downloadInfo = activeDownloads.get(downloadId);
  
  if (!downloadInfo) {
    return res.status(404).json({ message: 'Download not found' });
  }
  
  const { filePath, filename, fileSize } = downloadInfo;
  
  // Check if file still exists
  if (!fsSync.existsSync(filePath)) {
    downloadInfo.status = 'error';
    return res.status(404).json({ message: 'File not found' });
  }
  
  // Handle range requests for resumable downloads
  let start = 0;
  let end = fileSize - 1;
  
  if (req.headers.range) {
    const range = req.headers.range;
    const parts = range.replace(/bytes=/, "").split("-");
    start = parseInt(parts[0], 10);
    end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
  }
  
  const chunkSize = (end - start) + 1;
  
  // Update download info
  downloadInfo.downloaded = start;
  downloadInfo.progress = start === 0 ? 0 : Math.round((start / fileSize) * 100);
  downloadInfo.status = 'downloading';
  
  // Set response headers
  res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`);
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Content-Length', chunkSize);
  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  
  if (req.headers.range) {
    res.status(206);
  }
  
  // Create read stream
  const readStream = fsSync.createReadStream(filePath, { start, end });
  
  let downloadedBytes = start;
  let lastProgressUpdate = Date.now();
  const startTime = Date.now();
  
  readStream.on('data', (chunk) => {
    downloadedBytes += chunk.length;
    
    // Update progress every 500ms
    const now = Date.now();
    if (now - lastProgressUpdate >= 500) {
      const elapsedTime = (now - startTime) / 1000; // in seconds
      const speed = elapsedTime > 0 ? (downloadedBytes - start) / elapsedTime : 0;
      const currentProgress = Math.round((downloadedBytes / fileSize) * 100);
      
      downloadInfo.downloaded = downloadedBytes;
      downloadInfo.progress = currentProgress;
      downloadInfo.speed = formatFileSize(speed) + '/s';
      downloadInfo.status = 'downloading';
      
      console.log(`Progress: ${downloadId} - ${currentProgress}% - ${downloadInfo.speed}`);
      
      lastProgressUpdate = now;
    }
  });
  
  readStream.on('end', () => {
    downloadInfo.status = 'completed';
    downloadInfo.progress = 100;
    downloadInfo.downloaded = fileSize;
    console.log(`Download completed: ${downloadId}`);
    
    // Clean up after 5 minutes
    setTimeout(() => {
      activeDownloads.delete(downloadId);
    }, 5 * 60 * 1000);
  });
  
  readStream.on('error', (err) => {
    console.error('Error reading file:', err);
    downloadInfo.status = 'error';
    if (!res.headersSent) {
      res.status(500).json({ message: 'Error downloading file' });
    }
  });
  
  // Handle client disconnect
  req.on('close', () => {
    readStream.destroy();
    if (downloadInfo.status === 'downloading') {
      downloadInfo.status = 'paused';
      console.log(`Download paused due to client disconnect: ${downloadId}`);
    }
  });
  
  readStream.pipe(res);
});

// Add helper function to calculate speed if it doesn't exist
const calculateSpeed = (startTime, bytesDownloaded) => {
  const elapsedTime = (Date.now() - startTime) / 1000; // in seconds
  if (elapsedTime === 0) return 0;
  return Math.round(bytesDownloaded / elapsedTime);
};

// 3. Helper function for file size formatting
/*const formatFileSize = (bytes) => {
  if (bytes === 0) return '0';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};*/

// 4. Get all active downloads for a user (fixed)
app.get('/api/downloads', authenticateToken, (req, res) => {
  const userDownloads = [];
  
  for (const [downloadId, downloadInfo] of activeDownloads.entries()) {
    if (downloadId.startsWith(`${req.user.id}-`)) {
      userDownloads.push({
        downloadId,
        filename: downloadInfo.filename,
        fileSize: downloadInfo.fileSize,
        downloaded: downloadInfo.downloaded,
        progress: downloadInfo.progress,
        status: downloadInfo.status,
        speed: downloadInfo.speed,
        protocol: downloadInfo.protocol,
        startTime: downloadInfo.startTime,
        rdtStats: downloadInfo.rdtStats,
        filePath: downloadInfo.filePath
      });
    }
  }
  
  //console.log(`Found ${userDownloads.length} downloads for user ${req.user.id}`);
  res.json(userDownloads);
});

// 5. Pause download (fixed)
app.post('/api/download/:downloadId/pause', authenticateToken, (req, res) => {
  const { downloadId } = req.params;
  const downloadInfo = activeDownloads.get(downloadId);
  
  if (!downloadInfo) {
    return res.status(404).json({ message: 'Download not found' });
  }
  
  downloadInfo.status = 'paused';
  downloadInfo.paused = true;
  
  res.json({ message: 'Download paused' });
});

// 6. Resume download (fixed)
app.post('/api/download/:downloadId/resume', authenticateToken, (req, res) => {
  const { downloadId } = req.params;
  const downloadInfo = activeDownloads.get(downloadId);
  
  if (!downloadInfo) {
    return res.status(404).json({ message: 'Download not found' });
  }
  
  downloadInfo.status = 'downloading';
  downloadInfo.paused = false;
  
  res.json({ 
    message: 'Download resumed', 
    resumeFrom: downloadInfo.downloaded,
    downloadId: downloadId
  });
});

// 7. Cancel download (fixed)
app.delete('/api/download/:downloadId', authenticateToken, (req, res) => {
  const { downloadId } = req.params;
  const downloadInfo = activeDownloads.get(downloadId);
  
  if (!downloadInfo) {
    return res.status(404).json({ message: 'Download not found' });
  }
  
  activeDownloads.delete(downloadId);
  res.json({ message: 'Download cancelled' });
});

app.get('/api/download-progress/:downloadId', authenticateToken, (req, res) => {
  const { downloadId } = req.params;
  const downloadInfo = activeDownloads.get(downloadId);
  
  if (!downloadInfo) {
    return res.status(404).json({ message: 'Download not found' });
  }
  
  const response = {
    ...downloadInfo,
    protocol: downloadInfo.protocol || 'http'
  };
  
  // Include RDT stats if it's a TCP download
  if (downloadInfo.protocol === 'tcp-rdt') {
    response.rdtStats = downloadInfo.rdtStats;
  }
  
  res.json(response);
});



// Get available subfolders for a category
app.get('/api/subfolders/:category', authenticateToken, async (req, res) => {
  const { category } = req.params;
  const validCategories = ['movies', 'music', 'books'];
  
  console.log('Getting subfolders for category:', category);
  
  if (!validCategories.includes(category)) {
    console.log('Invalid category:', category);
    return res.status(400).json({ message: 'Invalid category' });
  }
  
  try {
    const categoryPath = path.join(__dirname, 'files', category);
    console.log('Checking path:', categoryPath);
    
    // Check if directory exists
    try {
      await fs.access(categoryPath);
    } catch (error) {
      console.log('Directory does not exist, creating it...');
      await initializeFolders(); // Reinitialize if missing
    }
    
    const items = await fs.readdir(categoryPath);
    const subfolders = [];
    
    for (const item of items) {
      const itemPath = path.join(categoryPath, item);
      try {
        const stats = await fs.stat(itemPath);
        if (stats.isDirectory()) {
          subfolders.push(item);
        }
      } catch (error) {
        console.log('Error checking item:', item, error.message);
      }
    }
    
    console.log('Found subfolders:', subfolders);
    res.json(subfolders);
  } catch (error) {
    console.error('Error getting subfolders:', error);
    res.status(500).json({ message: 'Error retrieving subfolders', error: error.message });
  }
});

// Upload route - CORRECTED VERSION
app.post('/api/upload/:category/:subfolder', authenticateToken, (req, res) => {
  console.log('Upload request received:', req.params);
  console.log('User:', req.user);
  
  // Check if user is admin
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const { category, subfolder } = req.params;
  const validCategories = ['movies', 'music', 'books'];
  
  if (!validCategories.includes(category)) {
    return res.status(400).json({ message: 'Invalid category' });
  }

  // Configure multer for this specific request
  const storage = multer.diskStorage({
    destination: async (req, file, cb) => {
      const uploadPath = path.join(__dirname, 'files', category, subfolder);
      console.log('Upload destination:', uploadPath);
      
      try {
        // Ensure directory exists
        await fs.mkdir(uploadPath, { recursive: true });
        cb(null, uploadPath);
      } catch (error) {
        console.error('Error creating upload directory:', error);
        cb(error);
      }
    },
    filename: (req, file, cb) => {
      // Keep original filename or add timestamp to avoid conflicts
      const timestamp = Date.now();
      const ext = path.extname(file.originalname);
      const name = path.basename(file.originalname, ext);
      const filename = `${name}_${timestamp}${ext}`;
      console.log('Generated filename:', filename);
      cb(null, filename);
    }
  });

  const upload = multer({ 
    storage,
    fileFilter: (req, file, cb) => {
      console.log('File filter - original name:', file.originalname);
      // Allow all file types for now, but you can add restrictions here
      cb(null, true);
    },
    limits: {
      fileSize: 500 * 1024 * 1024 // 500MB limit
    }
  }).single('file');

  upload(req, res, (err) => {
    if (err) {
      console.error('Multer upload error:', err);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'File too large. Maximum size is 500MB.' });
      }
      return res.status(500).json({ message: 'Upload failed', error: err.message });
    }

    if (!req.file) {
      console.log('No file in request');
      return res.status(400).json({ message: 'No file uploaded' });
    }

    console.log('File uploaded successfully:', req.file);
    res.json({ 
      message: 'File uploaded successfully', 
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      path: req.file.path
    });
  });
});

// Delete file (admin only)
app.delete('/api/files/:category/:subfolder/:filename', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  
  const { category, subfolder, filename } = req.params;
  const filePath = path.join(__dirname, 'files', category, subfolder, filename);
  
  try {
    await fs.unlink(filePath);
    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    console.error('Error deleting file:', error);
    res.status(500).json({ message: 'Error deleting file' });
  }
});

// Helper function to get content type
const getContentType = (filename) => {
  const ext = path.extname(filename).toLowerCase();
  const mimeTypes = {
    '.mp4': 'video/mp4',
    '.mkv': 'video/x-matroska',
    '.avi': 'video/x-msvideo',
    '.mov': 'video/quicktime',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.flac': 'audio/flac',
    '.m4a': 'audio/mp4',
    '.pdf': 'application/pdf',
    '.epub': 'application/epub+zip',
    '.mobi': 'application/x-mobipocket-ebook'
  };
  return mimeTypes[ext] || 'application/octet-stream';
};

// Add this endpoint to your server.js
app.get('/api/files', (req, res) => {
  const downloadsPath = path.join(__dirname, 'downloads');
  
  fs.readdir(downloadsPath, (err, files) => {
    if (err) {
      console.error('Error reading downloads directory:', err);
      return res.status(500).json({ error: 'Unable to read downloads directory' });
    }
    
    // Filter out directories if needed and prepare file data
    const fileList = files.map(file => {
      const filePath = path.join(downloadsPath, file);
      const stats = fs.statSync(filePath);
      return {
        name: file,
        path: filePath,
        size: stats.size,
        lastModified: stats.mtime
      };
    });
    
    res.json(fileList);
  });
});

// Search files
app.get('/api/search', authenticateToken, async (req, res) => {
  const { q } = req.query;
  if (!q) {
    return res.status(400).json({ message: 'Search query required' });
  }
  
  try {
    const results = [];
    const categories = ['movies', 'music', 'books'];
    
    for (const category of categories) {
      const categoryPath = path.join(__dirname, 'files', category);
      const subsections = await scanDirectory(categoryPath);
      
      for (const subsection of subsections) {
        const matchingFiles = subsection.files.filter(file => 
          file.name.toLowerCase().includes(q.toLowerCase())
        );
        
        if (matchingFiles.length > 0) {
          results.push({
            category,
            subsection: subsection.label,
            files: matchingFiles
          });
        }
      }
    }
    
    res.json(results);
  } catch (error) {
    console.error('Error searching files:', error);
    res.status(500).json({ message: 'Error searching files' });
  }
});


const http = require('http');
const net = require('net');
//const fs = require('fs');
//const fsSync = require('fs');
//const path = require('path');
const crypto = require('crypto');

// Create HTTP server for REST API
const server = http.createServer(app);

// RDT Protocol Constants
const RDT_CONSTANTS = {
  PACKET_SIZE: 1024,
  HEADER_SIZE: 32,
  DATA_SIZE: 992,
  TIMEOUT: 3000,
  MAX_RETRIES: 3,
  WINDOW_SIZE: 10
};

const PACKET_TYPES = {
  DATA: 0x01,
  ACK: 0x02,
  NACK: 0x03,
  START: 0x04,
  END: 0x05,
  RETRANSMIT: 0x06,
  HEARTBEAT: 0x07,
  HEARTBEAT_ACK: 0x08,
  FAST_RETRANSMIT: 0x09,
  DUPLICATE_ACK: 0x0A
};

// Global storage for active downloads (shared between HTTP and TCP)
//const activeDownloads = new Map();

// Enhanced RDT Server with TCP support
class RDTServer {
  constructor() {
    this.activeTransfers = new Map();
    this.rdtStats = new Map();
    this.tcpClients = new Map();
    this.tcpServer = null;
    this.port = 5001; // Separate port for TCP
  }

  // Initialize TCP server
  initializeTCPServer() {
    this.tcpServer = net.createServer((socket) => {
      console.log('New TCP client connected:', socket.remoteAddress);
      
      // Set socket options
      socket.setKeepAlive(true, 30000);
      socket.setNoDelay(true);
      
      // Handle socket events
      socket.on('data', (data) => {
        this.handleTCPData(socket, data);
      });
      
      socket.on('close', () => {
        console.log('TCP client disconnected');
        this.cleanupSocketTransfers(socket);
      });
      
      socket.on('error', (err) => {
        console.error('TCP socket error:', err);
        this.cleanupSocketTransfers(socket);
      });
      
      // Send welcome message
      this.sendTCPMessage(socket, {
        type: 'CONNECTED',
        message: 'RDT TCP Server ready',
        timestamp: Date.now()
      });
    });

    this.tcpServer.listen(this.port, () => {
      console.log(`RDT TCP Server listening on port ${this.port}`);
    });

    // Start heartbeat for TCP connections
    this.startTCPHeartbeat();
  }

  // Handle incoming TCP data
  handleTCPData(socket, data) {
    try {
      // Parse multiple JSON messages that might be in the buffer
      const messages = data.toString().split('\n').filter(msg => msg.trim());
      
      for (const msgStr of messages) {
        const message = JSON.parse(msgStr);
        this.processTCPMessage(socket, message);
      }
    } catch (err) {
      console.error('Failed to parse TCP message:', err);
      this.sendTCPError(socket, 'Invalid message format');
    }
  }

  // Process TCP messages
  processTCPMessage(socket, message) {
    const { downloadId } = message;
    
    switch (message.type) {
      case 'START_DOWNLOAD':
        this.startTCPDownload(socket, downloadId, message);
        break;
      case 'ACK':
        this.handleTCPAck(socket, downloadId, message);
        break;
      case 'NACK':
        this.handleTCPNack(socket, downloadId, message);
        break;
      case 'PAUSE':
        this.pauseTCPTransfer(downloadId);
        break;
      case 'RESUME':
        this.resumeTCPTransfer(downloadId);
        break;
      case 'CANCEL':
        this.cancelTCPTransfer(downloadId);
        break;
      case 'HEARTBEAT_ACK':
        this.handleHeartbeatAck(socket);
        break;
      case 'GET_STATS':
        this.sendTCPStats(socket, downloadId);
        break;
      case 'FAST_RETRANSMIT':
        this.handleFastRetransmit(socket, downloadId, message);
        break;
      default:
        console.warn('Unknown TCP message type:', message.type);
    }
  }

  //new
  /*handleFastRetransmit(socket, downloadId, message) {
  const transfer = this.activeTransfers.get(downloadId);
  if (!transfer) return;
  
  const { sequenceNumber } = message;
  const packet = transfer.window.find(p => p.sequenceNumber === sequenceNumber);
  
  if (packet) {
    console.log(`Fast retransmitting packet ${sequenceNumber}`);
    this.sendTCPMessage(socket, packet.packet);
    transfer.retransmissions++;
    
    // Update stats
    const stats = this.rdtStats.get(downloadId);
    if (stats) {
      stats.packetsRetransmitted++;
      stats.fastRetransmits = (stats.fastRetransmits || 0) + 1;
    }
  }
}*/
  /*handleFastRetransmit(socket, downloadId, message) {
  const transfer = this.activeTransfers.get(downloadId);
  if (!transfer) return;

  const { sequenceNumber } = message;

  // Retrieve the entry from sentPackets map
  const entry = transfer.sentPackets.get(sequenceNumber);
  if (!entry) {
    console.warn(`No sent packet found for seq ${sequenceNumber}`);
    return;
  }

  console.log(`⚡ Fast retransmitting packet ${sequenceNumber}`);

  // Resend the packet
  this.sendTCPMessage(socket, entry.packet);

  // Increment retry counter for this packet
  entry.retries = (entry.retries || 0) + 1;

  // Increment transfer-level retransmission count
  transfer.retransmissions = (transfer.retransmissions || 0) + 1;

  // Update RDT statistics
  const stats = this.rdtStats.get(downloadId);
  if (stats) {
    stats.packetsRetransmitted = (stats.packetsRetransmitted || 0) + 1;
    stats.fastRetransmits = (stats.fastRetransmits || 0) + 1;
  }
}*/
handleFastRetransmit(socket, downloadId, message) {
  const transfer = this.activeTransfers.get(downloadId);
  if (!transfer) return;

  const { sequenceNumber } = message;
  const packet = transfer.window.find(p => p.sequenceNumber === sequenceNumber);

  if (packet) {
    console.log(`Fast retransmitting packet ${sequenceNumber}`);
    this.sendTCPMessage(socket, packet.packet);
    transfer.retransmissions++;

    // Update stats
    const stats = this.rdtStats.get(downloadId);
    if (stats) {
      stats.packetsRetransmitted++;
      stats.fastRetransmits = (stats.fastRetransmits || 0) + 1;

      // --------- TCP Reno Loss Handling ----------
      stats.ssthresh = Math.max(1, stats.congestionWindow / 2);
      stats.congestionWindow = 1; // re-enter slow start
      console.log(`[LOSS] Fast retransmit triggered`);
      console.log(`[CWND Reset] cwnd: ${stats.congestionWindow} | ssthresh: ${stats.ssthresh}`);
      // ------------------------------------------
    }
  }
}



  // Start TCP download
  startTCPDownload(socket, downloadId, message) {
    const { filePath, resumeFrom = 0 } = message;
    
    if (!fsSync.existsSync(filePath)) {
      this.sendTCPError(socket, 'File not found');
      return;
    }

    const stats = fsSync.statSync(filePath);
    const fileSize = stats.size;
    
    // Store socket reference
    this.tcpClients.set(downloadId, socket);
    
    // Initialize transfer state
    const transfer = {
      socket,
      filePath,
      fileSize,
      downloadId,
      resumeFrom,
      currentPosition: resumeFrom,
      sequenceNumber: 0,
      expectedAck: 0,
      window: [],
      windowStart: 0,
      paused: false,
      startTime: Date.now(),
      totalPacketsSent: 0,
      totalPacketsAcked: 0,
      retransmissions: 0,
      duplicateAcks: 0,
      timeouts: 0,
      lastAckTime: Date.now(),
      throughput: 0,
      rtt: 0,
      rttSamples: [],
      lastProgressUpdate: Date.now(),
      lastReportedPosition: resumeFrom,
      cwnd: 1,              // Congestion window (packets)
  ssthresh: 64,          // Slow start threshold
  dupAcks: 0,            // Duplicate ACK counter
  lastAck: -1,
  sentPackets: new Map(),

    };

    this.activeTransfers.set(downloadId, transfer);
    
    // Initialize RDT stats
    this.rdtStats.set(downloadId, {
      packetsTransmitted: 0,
      packetsReceived: 0,
      packetsRetransmitted: 0,
      duplicateAcks: 0,
      timeouts: 0,
      averageRTT: 0,
      throughput: 0,
      windowSize: RDT_CONSTANTS.WINDOW_SIZE,
      congestionWindow: 1,
      errorRate: 0,
      lastUpdate: Date.now(),
      //congestionWindow: 1,
  ssthresh: 64,
  duplicateAcks: new Map(), // sequenceNumber => count
  packetsRetransmitted: 0,
  fastRetransmits: 0,
    });

    // Send start confirmation
    this.sendTCPMessage(socket, {
      type: 'START_CONFIRMED',
      downloadId,
      fileSize,
      resumeFrom,
      windowSize: RDT_CONSTANTS.WINDOW_SIZE
    });

    // Update activeDownloads status
    const downloadInfo = activeDownloads.get(downloadId);
    if (downloadInfo) {
      downloadInfo.status = 'downloading';
      downloadInfo.tcpConnected = true;
    }

    // Start sending data
    this.sendTCPData(downloadId);
  }

  // Send data packets via TCP
  sendTCPData(downloadId) {
    const transfer = this.activeTransfers.get(downloadId);
    if (!transfer || transfer.paused) return;

    const { socket, filePath, fileSize } = transfer;
    
    try {
      // Send packets within window
      while (transfer.window.length < Math.floor(transfer.cwnd) &&transfer.window.length < RDT_CONSTANTS.WINDOW_SIZE && 
             transfer.currentPosition < fileSize) { 
        
        const remainingBytes = fileSize - transfer.currentPosition;
        const chunkSize = Math.min(RDT_CONSTANTS.DATA_SIZE, remainingBytes);
        
        // Read data chunk
        const buffer = Buffer.alloc(chunkSize);
        const fd = fsSync.openSync(filePath, 'r');
        fsSync.readSync(fd, buffer, 0, chunkSize, transfer.currentPosition);
        fsSync.closeSync(fd);
        
        // Create data packet
        const packet = {
          type: 'DATA',
          downloadId,
          sequenceNumber: transfer.sequenceNumber,
          data: buffer.toString('base64'),
          position: transfer.currentPosition,
          fileSize: fileSize,
          timestamp: Date.now()
        };

        transfer.sentPackets.set(transfer.sequenceNumber, {
  sequenceNumber: transfer.sequenceNumber,
  packet,
  timestamp: Date.now(),
  retries: 0
});

        
        // Add to window
        transfer.window.push({
          sequenceNumber: transfer.sequenceNumber,
          packet,
          timestamp: Date.now(),
          retries: 0
        });
        
        // Send packet via TCP
        this.sendTCPMessage(socket, packet);
        transfer.totalPacketsSent++;
        
        // Update stats
        const stats = this.rdtStats.get(downloadId);
        if (stats) {
          stats.packetsTransmitted++;
          stats.lastUpdate = Date.now();
        }
        
        transfer.currentPosition += chunkSize;
        transfer.sequenceNumber++;
        
        // Update progress
        this.updateTCPProgress(transfer);
      }
      
      // Set timeout for oldest unacked packet
      if (transfer.window.length > 0) {
        setTimeout(() => {
          this.checkTCPTimeout(downloadId);
        }, RDT_CONSTANTS.TIMEOUT);
      }
      
    } catch (err) {
      console.error('Error sending TCP data:', err);
      this.sendTCPError(socket, 'Error reading file');
    }
  }

  // Handle TCP ACK
  /*handleTCPAck(socket, downloadId, message) {
    const transfer = this.activeTransfers.get(downloadId);
    if (!transfer) return;
    
      //new
    // Simulate packet loss with probability p (e.g., 0.1 = 10%)
  const PACKET_LOSS_PROBABILITY = 0.1;
  if (Math.random() < PACKET_LOSS_PROBABILITY) {
    console.log(`Simulating packet loss for ACK ${message.ackNumber}`);
    return; // Drop the ACK
  }
    const { ackNumber, timestamp } = message;
    
    // Calculate RTT
    const rtt = Date.now() - timestamp;
    transfer.rttSamples.push(rtt);
    if (transfer.rttSamples.length > 10) {
      transfer.rttSamples.shift();
    }
    transfer.rtt = transfer.rttSamples.reduce((a, b) => a + b) / transfer.rttSamples.length;
    
    // Remove acknowledged packets from window
    /*transfer.window = transfer.window.filter(packet => packet.sequenceNumber > ackNumber);
    transfer.totalPacketsAcked++;
    transfer.lastAckTime = Date.now();*/

    //new
    // Replace the existing ACK handling logic
// Instead of removing packets > ackNumber, implement cumulative ACK
    /*let highestInOrder = this.findHighestInOrderPacket(transfer, ackNumber);
    transfer.window = transfer.window.filter(packet => packet.sequenceNumber > highestInOrder);
    
    // Update stats
    const stats = this.rdtStats.get(downloadId);
    if (stats) {
      stats.packetsReceived++;
      stats.averageRTT = transfer.rtt;
      stats.throughput = this.calculateThroughput(transfer);
      stats.lastUpdate = Date.now();
    }
    
    // Update progress
    this.updateTCPProgress(transfer);
    
    // Send more data if window has space
    this.sendTCPData(downloadId);
    
    // Check if transfer is complete
    if (transfer.currentPosition >= transfer.fileSize && transfer.window.length === 0) {
      this.completeTCPTransfer(downloadId);
    }
  }*/
  // Handle TCP ACK
/*handleTCPAck(socket, downloadId, message) {
  const transfer = this.activeTransfers.get(downloadId);
  if (!transfer) return;

  // ✅ Simulate packet loss (e.g., 10% chance of dropping ACK)
  const PACKET_LOSS_PROBABILITY = 0.1;
  if (Math.random() < PACKET_LOSS_PROBABILITY) {
    console.log(`Simulating packet loss for ACK ${message.ackNumber}`);
    return;
  }

  const { ackNumber, timestamp } = message;

  // ✅ RTT calculation
  const rtt = Date.now() - timestamp;
  transfer.rttSamples.push(rtt);
  if (transfer.rttSamples.length > 10) {
    transfer.rttSamples.shift();
  }
  transfer.rtt = transfer.rttSamples.reduce((a, b) => a + b) / transfer.rttSamples.length;

  // ✅ Cumulative ACK logic
  const highestInOrder = this.findHighestInOrderPacket(transfer, ackNumber);
  const ackedPackets = transfer.window.filter(p => p.sequenceNumber <= highestInOrder).length;

  // Remove acknowledged packets from the window
  transfer.window = transfer.window.filter(packet => packet.sequenceNumber > highestInOrder);

  // ✅ Update transfer stats
  transfer.totalPacketsAcked += ackedPackets;
  transfer.expectedAck = highestInOrder + 1;
  transfer.lastAckTime = Date.now();

  // ✅ Update RDT stats
  const stats = this.rdtStats.get(downloadId);
  if (stats) {
    stats.packetsReceived += ackedPackets;
    stats.averageRTT = transfer.rtt;
    stats.throughput = this.calculateThroughput(transfer);
    stats.lastUpdate = Date.now();
  }

  // ✅ TCP Reno Logic
  if (ackNumber === transfer.lastAck) {
    // Duplicate ACK
    transfer.dupAcks++;
    if (transfer.dupAcks === 3) {
      // 🚨 Fast Retransmit
      console.log(`[TCP Reno] Fast Retransmit: Packet ${ackNumber + 1}`);
      transfer.ssthresh = Math.max(Math.floor(transfer.cwnd / 2), 1);
      transfer.cwnd = transfer.ssthresh + 3;
      this.resendPacket(transfer, ackNumber + 1);
    } else if (transfer.dupAcks > 3) {
      transfer.cwnd += 1; // Inflate window for extra dup ACKs
    }
  } else if (ackNumber > transfer.lastAck) {
    // New ACK
    if (transfer.cwnd < transfer.ssthresh) {
      // 🌱 Slow Start
      transfer.cwnd += 1;
    } else {
      // 📈 Congestion Avoidance
      transfer.cwnd += 1 / transfer.cwnd;
    }
    transfer.dupAcks = 0;
    transfer.lastAck = ackNumber;
  }

  // ✅ Log Reno parameters
  console.log(
    `[TCP Reno] cwnd: ${transfer.cwnd.toFixed(2)}, ` +
    `ssthresh: ${transfer.ssthresh}, ` +
    `dupAcks: ${transfer.dupAcks}`
  );

  // ✅ Update progress for UI and monitoring
  this.updateTCPProgress(transfer);

  // ✅ Send more data if window has space
  this.sendTCPData(downloadId);

  // ✅ Check if transfer is complete
  if (
    transfer.currentPosition >= transfer.fileSize &&
    transfer.window.length === 0
  ) {
    this.completeTCPTransfer(downloadId);
  }
}*/
/*handleTCPAck(socket, downloadId, message) {
  const transfer = this.activeTransfers.get(downloadId);
  if (!transfer) return;

  // ✅ Simulate packet loss (10% chance)
  const PACKET_LOSS_PROBABILITY = 0.1;
  if (Math.random() < PACKET_LOSS_PROBABILITY) {
    console.log(`Simulating packet loss for ACK ${message.ackNumber}`);
    return;
  }

  const { ackNumber, timestamp } = message;

  // ✅ RTT calculation
  const rtt = Date.now() - timestamp;
  transfer.rttSamples.push(rtt);
  if (transfer.rttSamples.length > 10) {
    transfer.rttSamples.shift();
  }
  transfer.rtt = transfer.rttSamples.reduce((a, b) => a + b) / transfer.rttSamples.length;

  // ✅ Cumulative ACK handling
  const highestInOrder = this.findHighestInOrderPacket(transfer, ackNumber);
  const ackedPackets = transfer.window.filter(p => p.sequenceNumber <= highestInOrder).length;
  transfer.window = transfer.window.filter(packet => packet.sequenceNumber > highestInOrder);

  // ✅ Update transfer state
  transfer.totalPacketsAcked += ackedPackets;
  transfer.expectedAck = highestInOrder + 1;
  transfer.lastAckTime = Date.now();

  // ✅ RDT statistics update
  const stats = this.rdtStats.get(downloadId);
  if (stats) {
    stats.packetsReceived += ackedPackets;
    stats.averageRTT = transfer.rtt;
    stats.throughput = this.calculateThroughput(transfer);
    stats.lastUpdate = Date.now();

    // 🧠 TCP Reno Congestion Window Update (based on new cumulative ACK)
    if (ackNumber === transfer.lastAck) {
      // 🔁 Duplicate ACK
      transfer.dupAcks++;
      if (transfer.dupAcks === 3) {
        // 🚨 Fast Retransmit
        console.log(`[TCP Reno] Fast Retransmit triggered: Resending packet ${ackNumber + 1}`);
        transfer.ssthresh = Math.max(Math.floor(transfer.cwnd / 2), 1);
        transfer.cwnd = transfer.ssthresh + 3;
        this.resendPacket(transfer, ackNumber + 1);
      } else if (transfer.dupAcks > 3) {
        transfer.cwnd += 1; // Inflate window for extra duplicate ACKs
      }
    } else if (ackNumber > transfer.lastAck) {
      // ✅ New ACK
      if (transfer.cwnd < transfer.ssthresh) {
        // 🌱 Slow Start
        transfer.cwnd += 1;
      } else {
        // 📈 Congestion Avoidance
        transfer.cwnd += 1 / transfer.cwnd;
      }
      transfer.dupAcks = 0;
      transfer.lastAck = ackNumber;
    }

    // 🔍 Sync stats congestion window values with transfer
    stats.congestionWindow = transfer.cwnd;
    stats.ssthresh = transfer.ssthresh;

    // 🖨️ Log current congestion state
    console.log(
      `[TCP Reno] cwnd: ${transfer.cwnd.toFixed(2)}, ` +
      `ssthresh: ${transfer.ssthresh}, dupAcks: ${transfer.dupAcks}`
    );
  }

  // ✅ Update progress (UI, logging, etc.)
  this.updateTCPProgress(transfer);

  // ✅ Send more data if window allows
  this.sendTCPData(downloadId);

  // ✅ Check for transfer completion
  if (
    transfer.currentPosition >= transfer.fileSize &&
    transfer.window.length === 0
  ) {
    this.completeTCPTransfer(downloadId);
  }
}


resendPacket(transfer, sequenceNumber) {
  const packet = transfer.window.find(p => p.sequenceNumber === sequenceNumber);
  if (packet) {
    console.log(`Resending packet ${sequenceNumber}`);
    this.sendTCPMessage(transfer.socket, packet.packet);
    packet.retries++;
    packet.timestamp = Date.now();
    transfer.retransmissions++;
  }
}*/
// Updated handleTCPAck with complete TCP Reno implementation
handleTCPAck(socket, downloadId, message) {
  const transfer = this.activeTransfers.get(downloadId);
  if (!transfer) return;

  const { ackNumber, timestamp } = message;

  // Calculate RTT
  const rtt = Date.now() - timestamp;
  transfer.rttSamples.push(rtt);
  if (transfer.rttSamples.length > 10) {
    transfer.rttSamples.shift();
  }
  transfer.rtt = transfer.rttSamples.reduce((a, b) => a + b) / transfer.rttSamples.length;

  // Handle cumulative ACK
  const highestInOrder = this.findHighestInOrderPacket(transfer, ackNumber);
  const ackedPackets = transfer.window.filter(p => p.sequenceNumber <= highestInOrder).length;
  
  // Remove acknowledged packets from window
  transfer.window = transfer.window.filter(packet => packet.sequenceNumber > highestInOrder);
  
  // Update transfer state
  transfer.totalPacketsAcked += ackedPackets;
  transfer.expectedAck = highestInOrder + 1;
  transfer.lastAckTime = Date.now();

  // Update stats
  const stats = this.rdtStats.get(downloadId);
  if (stats) {
    stats.packetsReceived += ackedPackets;
    stats.averageRTT = transfer.rtt;
    stats.throughput = this.calculateThroughput(transfer);
    stats.lastUpdate = Date.now();
  }

  // ========== TCP RENO CONGESTION CONTROL ==========
  // 1. Handle duplicate ACKs (Fast Retransmit/Fast Recovery)
  if (ackNumber === transfer.lastAck) {
    transfer.dupAcks++;
    
    // Triple duplicate ACK detection
    if (transfer.dupAcks === 3) {
      // Fast Retransmit
      console.log(`[TCP Reno] Fast Retransmit triggered for packet ${ackNumber + 1}`);
      
      // Set new threshold (half of current cwnd, but at least 2 MSS)
      transfer.ssthresh = Math.max(Math.floor(transfer.cwnd / 2), 2);
      
      // Enter Fast Recovery: set cwnd to ssthresh + 3
      transfer.cwnd = transfer.ssthresh + 3;
      
      // Retransmit the lost packet
      this.resendPacket(transfer, ackNumber + 1);
      
      // Update stats
      if (stats) {
        stats.fastRetransmits = (stats.fastRetransmits || 0) + 1;
      }
    } 
    // During Fast Recovery (after 3 dupACKs)
    else if (transfer.dupAcks > 3) {
      // Inflate window by 1 MSS for each additional dupACK
      transfer.cwnd += 1;
    }
  } 
  // 2. Handle new ACKs
  else if (ackNumber > transfer.lastAck) {
    // Exit Fast Recovery if we were in it
    if (transfer.dupAcks >= 3) {
      // Deflate window to ssthresh
      transfer.cwnd = transfer.ssthresh;
    }
    transfer.dupAcks = 0;
    
    // Update last acknowledged sequence number
    transfer.lastAck = ackNumber;
    
    // Window growth based on current phase
    if (transfer.cwnd < transfer.ssthresh) {
      // ===== SLOW START PHASE =====
      // Exponential growth: increase by 1 MSS per ACK
      transfer.cwnd += 1;
      console.log(`[TCP Reno] Slow Start: cwnd=${transfer.cwnd.toFixed(2)}`);
    } else {
      // ===== CONGESTION AVOIDANCE PHASE =====
      // Linear growth: increase by 1/cwnd per ACK
      transfer.cwnd += 1 / transfer.cwnd;
      console.log(`[TCP Reno] Congestion Avoidance: cwnd=${transfer.cwnd.toFixed(2)}`);
    }
  }

  // Log current state
  console.log(
    `[TCP Reno] cwnd: ${transfer.cwnd.toFixed(2)}, ` +
    `ssthresh: ${transfer.ssthresh}, ` +
    `dupAcks: ${transfer.dupAcks}`
  );

  // Sync stats with transfer state
  if (stats) {
    stats.congestionWindow = transfer.cwnd;
    stats.ssthresh = transfer.ssthresh;
    stats.dupAcks = transfer.dupAcks;
  }

  // Update progress and send more data
  this.updateTCPProgress(transfer);
  this.sendTCPData(downloadId);

  // Check for transfer completion
  if (transfer.currentPosition >= transfer.fileSize && transfer.window.length === 0) {
    this.completeTCPTransfer(downloadId);
  }
}

// Updated timeout handling with proper Reno behavior
checkTCPTimeout(downloadId) {
  const transfer = this.activeTransfers.get(downloadId);
  if (!transfer || transfer.paused) return;

  const now = Date.now();
  const dynamicTimeout = transfer.estimatedTimeout || RDT_CONSTANTS.TIMEOUT;

  // Check for timed out packets
  for (const packet of transfer.window) {
    if (now - packet.timestamp > dynamicTimeout) {
      if (packet.retries < RDT_CONSTANTS.MAX_RETRIES) {
        // ===== TCP RENO TIMEOUT HANDLING =====
        console.log('[TCP Reno] Timeout detected, entering Slow Start');
        
        // 1. Set ssthresh to half of current cwnd (min 2 MSS)
        transfer.ssthresh = Math.max(Math.floor(transfer.cwnd / 2), 2);
        
        // 2. Reset cwnd to 1 MSS (Slow Start)
        transfer.cwnd = 1;
        transfer.dupAcks = 0;
        
        // 3. Retransmit the oldest unacknowledged packet
        const oldestUnacked = transfer.window.reduce((oldest, current) => 
          current.sequenceNumber < oldest.sequenceNumber ? current : oldest
        );
        
        this.resendPacket(transfer, oldestUnacked.sequenceNumber);
        packet.timestamp = now;
        packet.retries++;
        transfer.retransmissions++;
        transfer.timeouts++;

        // Update stats
        const stats = this.rdtStats.get(downloadId);
        if (stats) {
          stats.packetsRetransmitted++;
          stats.timeouts++;
          stats.errorRate = (stats.packetsRetransmitted / stats.packetsTransmitted) * 100;
        }
      } else {
        // Max retries reached
        this.sendTCPError(transfer.socket, 'Max retries reached');
        this.cleanupTCPTransfer(downloadId);
        return;
      }
    }
  }
}

// Helper method to resend a packet
resendPacket(transfer, sequenceNumber) {
  const packet = transfer.window.find(p => p.sequenceNumber === sequenceNumber);
  if (packet) {
    console.log(`Resending packet ${sequenceNumber}`);
    this.sendTCPMessage(transfer.socket, packet.packet);
    packet.retries++;
    packet.timestamp = Date.now();
    transfer.retransmissions++;
  }
}
  // Handle TCP NACK
  handleTCPNack(socket, downloadId, message) {
    const transfer = this.activeTransfers.get(downloadId);
    if (!transfer) return;

    const { sequenceNumber } = message;
    
    // Find and retransmit the packet
    const packet = transfer.window.find(p => p.sequenceNumber === sequenceNumber);
    if (packet) {
      this.sendTCPMessage(socket, packet.packet);
      transfer.retransmissions++;
      
      // Update stats
      const stats = this.rdtStats.get(downloadId);
      if (stats) {
        stats.packetsRetransmitted++;
        stats.errorRate = (stats.packetsRetransmitted / stats.packetsTransmitted) * 100;
      }
    }
  }


  //new
  findHighestInOrderPacket(transfer, ackNumber) {
  // Find the highest in-order packet that can be cumulatively acknowledged
  let highest = ackNumber;
  const sortedWindow = transfer.window.sort((a, b) => a.sequenceNumber - b.sequenceNumber);
  
  for (let packet of sortedWindow) {
    if (packet.sequenceNumber === highest + 1) {
      highest = packet.sequenceNumber;
    } else {
      break;
    }
  }
  return highest;
}
  // Update progress for TCP transfer
  updateTCPProgress(transfer) {
    const highestPosition = Math.max(transfer.currentPosition, transfer.lastReportedPosition || 0);
    transfer.lastReportedPosition = highestPosition;

    const progress = Math.round((highestPosition / transfer.fileSize) * 100);

    // Update HTTP server's activeDownloads
    const downloadInfo = activeDownloads.get(transfer.downloadId);
    if (downloadInfo) {
      downloadInfo.downloaded = highestPosition;
      downloadInfo.progress = progress;
      downloadInfo.speed = this.formatSpeed(this.calculateThroughput(transfer));
      
      // Update RDT stats
      downloadInfo.rdtStats = {
        ...downloadInfo.rdtStats,
        packetsTransmitted: transfer.totalPacketsSent,
        packetsReceived: transfer.totalPacketsAcked,
        packetsRetransmitted: transfer.retransmissions,
        duplicateAcks: transfer.duplicateAcks,
        timeouts: transfer.timeouts,
        averageRTT: transfer.rtt,
        throughput: this.calculateThroughput(transfer),
        errorRate: transfer.totalPacketsSent > 0 ? (transfer.retransmissions / transfer.totalPacketsSent) * 100 : 0,
        lastUpdate: Date.now(),
        congestionWindow: transfer.cwnd,
  ssthresh: transfer.ssthresh,
  dupAcks: transfer.dupAcks
      };
    }

    // Send progress update via TCP
    this.sendTCPMessage(transfer.socket, {
      type: 'PROGRESS',
      downloadId: transfer.downloadId,
      progress: progress,
      downloaded: highestPosition,
      fileSize: transfer.fileSize,
      speed: this.formatSpeed(this.calculateThroughput(transfer)),
      rdtStats: downloadInfo ? downloadInfo.rdtStats : {}
    });
  }

  // TCP timeout check
  checkTCPTimeout(downloadId) {
    const transfer = this.activeTransfers.get(downloadId);
    if (!transfer || transfer.paused) return;
    
    const now = Date.now();
    // Use dynamic timeout from client RTT measurements
  const dynamicTimeout = transfer.estimatedTimeout || RDT_CONSTANTS.TIMEOUT;
    // Check for timed out packets
    for (const packet of transfer.window) {
      if (now - packet.timestamp > dynamicTimeout) {
        if (packet.retries < RDT_CONSTANTS.MAX_RETRIES) {


          // ❌ Timeout behavior
    console.log('[TCP Reno] Timeout. Slow start reset');
    transfer.ssthresh = Math.max(Math.floor(transfer.cwnd / 2), 1);
    transfer.cwnd = 1;
    transfer.dupAcks = 0;
          // Retransmit
          this.sendTCPMessage(transfer.socket, packet.packet);
          packet.timestamp = now;
          packet.retries++;
          transfer.retransmissions++;
          transfer.timeouts++;
          
          // Update stats
          const stats = this.rdtStats.get(downloadId);
          if (stats) {
            stats.packetsRetransmitted++;
            stats.timeouts++;
            stats.errorRate = (stats.packetsRetransmitted / stats.packetsTransmitted) * 100;
          }
        } else {
          // Max retries reached, abort transfer
          this.sendTCPError(transfer.socket, 'Max retries reached');
          this.cleanupTCPTransfer(downloadId);
          return;
        }
      }
    }
  }

  // Send TCP message
  sendTCPMessage(socket, message) {
    try {
      const data = JSON.stringify(message) + '\n';
      socket.write(data);
    } catch (err) {
      console.error('Error sending TCP message:', err);
    }
  }

  // Send TCP error
  sendTCPError(socket, message) {
    this.sendTCPMessage(socket, {
      type: 'ERROR',
      message,
      timestamp: Date.now()
    });
  }

  // Start heartbeat for TCP connections
  startTCPHeartbeat() {
    setInterval(() => {
      this.tcpClients.forEach((socket, downloadId) => {
        if (socket.destroyed) {
          this.tcpClients.delete(downloadId);
          this.cleanupTCPTransfer(downloadId);
          return;
        }
        
        this.sendTCPMessage(socket, {
          type: 'HEARTBEAT',
          timestamp: Date.now()
        });
      });
    }, 30000); // 30 seconds
  }

  // Handle heartbeat ACK
  handleHeartbeatAck(socket) {
    // Connection is alive
    socket.lastHeartbeat = Date.now();
  }

  // Pause TCP transfer
  pauseTCPTransfer(downloadId) {
    const transfer = this.activeTransfers.get(downloadId);
    if (transfer) {
      transfer.paused = true;
      this.sendTCPMessage(transfer.socket, {
        type: 'PAUSED',
        downloadId,
        sequenceNumber: transfer.sequenceNumber
      });
      
      // Update activeDownloads
      const downloadInfo = activeDownloads.get(downloadId);
      if (downloadInfo) {
        downloadInfo.status = 'paused';
      }
    }
  }

  // Resume TCP transfer
  resumeTCPTransfer(downloadId) {
    const transfer = this.activeTransfers.get(downloadId);
    if (transfer) {
      transfer.paused = false;
      this.sendTCPMessage(transfer.socket, {
        type: 'RESUMED',
        downloadId,
        resumeFrom: transfer.currentPosition
      });
      
      // Update activeDownloads
      const downloadInfo = activeDownloads.get(downloadId);
      if (downloadInfo) {
        downloadInfo.status = 'downloading';
      }
      
      this.sendTCPData(downloadId);
    }
  }

  // Cancel TCP transfer
  cancelTCPTransfer(downloadId) {
    const transfer = this.activeTransfers.get(downloadId);
    if (transfer) {
      this.sendTCPMessage(transfer.socket, {
        type: 'CANCELLED',
        downloadId
      });
      
      // Update activeDownloads
      const downloadInfo = activeDownloads.get(downloadId);
      if (downloadInfo) {
        downloadInfo.status = 'cancelled';
      }
      
      this.cleanupTCPTransfer(downloadId);
    }
  }

  // Complete TCP transfer
  completeTCPTransfer(downloadId) {
    const transfer = this.activeTransfers.get(downloadId);
    if (transfer) {
      this.sendTCPMessage(transfer.socket, {
        type: 'COMPLETED',
        downloadId,
        totalPackets: transfer.totalPacketsSent,
        totalAcks: transfer.totalPacketsAcked,
        retransmissions: transfer.retransmissions,
        averageRTT: transfer.rtt
      });
      
      // Update activeDownloads
      const downloadInfo = activeDownloads.get(downloadId);
      if (downloadInfo) {
        downloadInfo.status = 'completed';
        downloadInfo.progress = 100;
      }
      
      this.cleanupTCPTransfer(downloadId);
    }
  }

  // Send TCP stats
  sendTCPStats(socket, downloadId) {
    const stats = this.rdtStats.get(downloadId);
    if (stats) {
      this.sendTCPMessage(socket, {
        type: 'STATS',
        downloadId,
        stats
      });
    }
  }

  // Calculate throughput
  calculateThroughput(transfer) {
    const elapsed = (Date.now() - transfer.startTime) / 1000;
    const bytesTransferred = transfer.totalPacketsAcked * RDT_CONSTANTS.DATA_SIZE;
    return bytesTransferred / elapsed; // bytes per second
  }

  // Format speed
  formatSpeed(bytesPerSecond) {
    const units = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
    let size = bytesPerSecond;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    
    return `${size.toFixed(2)} ${units[unitIndex]}`;
  }

  // Cleanup TCP transfer
  cleanupTCPTransfer(downloadId) {
    const transfer = this.activeTransfers.get(downloadId);
    if (transfer) {
      // Clean up RDT stats after 5 minutes
      setTimeout(() => {
        this.rdtStats.delete(downloadId);
      }, 5 * 60 * 1000);
    }
    
    this.activeTransfers.delete(downloadId);
    this.tcpClients.delete(downloadId);
  }

  // Cleanup transfers for a specific socket
  cleanupSocketTransfers(socket) {
    const transfersToCleanup = [];
    
    this.activeTransfers.forEach((transfer, downloadId) => {
      if (transfer.socket === socket) {
        transfersToCleanup.push(downloadId);
      }
    });
    
    transfersToCleanup.forEach(downloadId => {
      this.cleanupTCPTransfer(downloadId);
    });
  }

  // Get all active transfers (for monitoring)
  getActiveTransfers() {
    const transfers = [];
    this.activeTransfers.forEach((transfer, downloadId) => {
      transfers.push({
        downloadId,
        filename: path.basename(transfer.filePath),
        progress: Math.round((transfer.currentPosition / transfer.fileSize) * 100),
        speed: this.formatSpeed(this.calculateThroughput(transfer)),
        status: transfer.paused ? 'paused' : 'downloading',
        rdtStats: this.rdtStats.get(downloadId)
      });
    });
    return transfers;
  }
}

// Initialize RDT server
const rdtServer = new RDTServer();

// Updated HTTP endpoint for TCP downloads
app.post('/api/download/tcp/:category/:subfolder/:filename', authenticateToken, (req, res) => {
  const { category, subfolder, filename } = req.params;
  const { resumeFrom = 0 } = req.body;
  const filePath = path.join(__dirname, 'files', category, subfolder, filename);
  const downloadId = `${req.user.id}-${Date.now()}`;
  
  // Check if file exists
  if (!fsSync.existsSync(filePath)) {
    return res.status(404).json({ message: 'File not found' });
  }
  
  const stats = fsSync.statSync(filePath);
  const fileSize = stats.size;
  
  // Store download info
  activeDownloads.set(downloadId, {
    filename,
    filePath,
    fileSize,
    downloaded: resumeFrom,
    progress: resumeFrom === 0 ? 0 : Math.round((resumeFrom / fileSize) * 100),
    status: 'pending',
    startTime: Date.now(),
    paused: false,
    protocol: 'tcp-rdt',
    speed: '0 B/s',
    tcpConnected: false,
    rdtStats: {
      packetsTransmitted: 0,
      packetsReceived: 0,
      packetsRetransmitted: 0,
      duplicateAcks: 0,
      timeouts: 0,
      averageRTT: 0,
      throughput: 0,
      windowSize: RDT_CONSTANTS.WINDOW_SIZE,
      congestionWindow: 1,
      errorRate: 0,
      lastUpdate: Date.now()
    }
  });
  
  // Return download info for TCP connection
  res.json({
    downloadId,
    fileSize,
    resumeFrom,
    tcpHost: 'localhost',
    tcpPort: rdtServer.port,
    filePath,
    message: 'TCP download initialized - connect to TCP server to start'
  });
});

const { spawn } = require('child_process');

app.post('/api/tcp-download/run', authenticateToken, (req, res) => {
  const { category, subfolder, filename } = req.body;

  if (!category || !subfolder || !filename) {
    return res.status(400).json({ message: 'Missing parameters' });
  }

  const child = spawn('node', ['runClient.js', category, subfolder, filename]);

  child.stdout.on('data', (data) => {
    console.log(`TCP Client: ${data}`);
  });

  child.stderr.on('data', (data) => {
    console.error(`TCP Client Error: ${data}`);
  });

  child.on('exit', (code) => {
    console.log(`TCP Client exited with code ${code}`);
  });

  return res.json({ message: 'TCP download triggered from server' });
});


// API endpoint to get download progress
app.get('/api/download/progress/:downloadId', authenticateToken, (req, res) => {
  const { downloadId } = req.params;
  const downloadInfo = activeDownloads.get(downloadId);
  
  if (!downloadInfo) {
    return res.status(404).json({ message: 'Download not found' });
  }
  
  res.json(downloadInfo);
});

// API endpoint to get all active downloads
app.get('/api/downloads/active', authenticateToken, (req, res) => {
  const downloads = Array.from(activeDownloads.entries()).map(([id, info]) => ({
    downloadId: id,
    ...info
  }));
  
  res.json(downloads);
});

// API endpoint to control downloads
app.post('/api/download/control/:downloadId', authenticateToken, (req, res) => {
  const { downloadId } = req.params;
  const { action } = req.body; // 'pause', 'resume', 'cancel'
  
  switch (action) {
    case 'pause':
      rdtServer.pauseTCPTransfer(downloadId);
      break;
    case 'resume':
      rdtServer.resumeTCPTransfer(downloadId);
      break;
    case 'cancel':
      rdtServer.cancelTCPTransfer(downloadId);
      break;
    default:
      return res.status(400).json({ message: 'Invalid action' });
  }
  
  res.json({ message: `Download ${action} requested` });
});

// Initialize and start server
const startServer = async () => {
  await initializeFolders();
  
  const HTTP_PORT = process.env.PORT || 5000;
  
  // Start HTTP server
  server.listen(HTTP_PORT, () => {
    console.log(`HTTP Server running on port ${HTTP_PORT}`);
  });
  
  // Start TCP server
  rdtServer.initializeTCPServer();
  
  //console.log(`\nDemo Credentials:`);
  //console.log(`User: demo_user / password123`);
  //console.log(`Admin: demo_admin / admin123`);
  console.log(`\nAPI Endpoints:`);
  console.log(`POST /api/login - Login`);
  console.log(`GET /api/files/:category - Get files by category`);
  console.log(`POST /api/download/tcp/:category/:subfolder/:filename - Start TCP download`);
  console.log(`GET /api/download/progress/:downloadId - Get download progress`);
  console.log(`GET /api/downloads/active - Get all active downloads`);
  console.log(`POST /api/download/control/:downloadId - Control download (pause/resume/cancel)`);
};

startServer();