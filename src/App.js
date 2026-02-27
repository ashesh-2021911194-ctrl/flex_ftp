import React, { useState, useEffect,useRef } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  InputBase,
  Tabs,
  Tab,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Collapse,
  Paper,
  Button,
  Divider,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Snackbar,
  CircularProgress,
  Chip
} from '@mui/material';

import {
  Save as SaveIcon,
  Download as DownloadIcon,
  Notifications as NotificationsIcon,
  Pause as PauseIcon,
  PlayArrow as PlayIcon,
  Cancel as CancelIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  CloudDownload as CloudDownloadIcon
} from '@mui/icons-material';
//import NetworkCheckIcon from '@mui/icons-material/NetworkCheck';
//import CheckCircleIcon from '@mui/icons-material/CheckCircle';
//import PauseIcon from '@mui/icons-material/Pause';
//import ErrorIcon from '@mui/icons-material/Error';
import InfoIcon from '@mui/icons-material/Info';
import StopIcon from '@mui/icons-material/Stop';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import TimelineIcon from '@mui/icons-material/Timeline';
import DataUsageIcon from '@mui/icons-material/DataUsage';
import { NetworkCheck } from '@mui/icons-material';
import MenuIcon from '@mui/icons-material/Menu';
import { useCallback } from "react";
import MusicNoteIcon from '@mui/icons-material/MusicNote';
import Grid from "@mui/material/Grid";
import NetworkCheckIcon from '@mui/icons-material/NetworkCheck';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';
import Tooltip from '@mui/material/Tooltip';
import NetworkIcon from '@mui/icons-material/NetworkCheck';
//import TimelineIcon from '@mui/icons-material/Timeline';
import SpeedIcon from '@mui/icons-material/Speed';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import { useSnackbar } from 'notistack';
import axios from 'axios';
import { X, Download, Play, Pause, Square, ChevronDown, ChevronUp, Activity, Clock, Zap, AlertTriangle, Save, Bell } from 'lucide-react';
import MenuItem from '@mui/material/MenuItem';
import AccountCircle from '@mui/icons-material/AccountCircle';
import Logout from '@mui/icons-material/Logout';
import SearchIcon from '@mui/icons-material/Search';
import MovieIcon from '@mui/icons-material/Movie';
//import MusicNoteIcon from '@mui/icons-material/MusicNote';
import BookIcon from '@mui/icons-material/Book';
import FolderIcon from '@mui/icons-material/Folder';

//import PlayArrowIcon from '@mui/icons-material/PlayArrow';
//import DownloadIcon from '@mui/icons-material/Download';
//import SaveIcon from '@mui/icons-material/Save';
import DownloadingIcon from '@mui/icons-material/Downloading';
//import NotificationsIcon from '@mui/icons-material/Notifications';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import LoginIcon from '@mui/icons-material/Login';
import UploadIcon from '@mui/icons-material/Upload';
import DeleteIcon from '@mui/icons-material/Delete';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import LinearProgress from '@mui/material/LinearProgress';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Badge from '@mui/material/Badge';
import LogoutIcon from '@mui/icons-material/Logout';
import InputAdornment from '@mui/material/InputAdornment';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { AlertTitle } from '@mui/material';

const API_BASE_URL = 'http://localhost:5000/api';

const categories = [
  { label: 'Movies', icon: <MovieIcon />, key: 'movies' },
  { label: 'Music', icon: <MusicNoteIcon />, key: 'music' },
  { label: 'Books', icon: <BookIcon />, key: 'books' },
];

const fileTypeIcon = (type) => {
  switch (type) {
    case 'video':
      return <MovieIcon color="primary" />;
    case 'audio':
      return <MusicNoteIcon color="secondary" />;
    case 'pdf':
      return <BookIcon color="action" />;
    case 'epub':
      return <BookIcon color="action" />;
    default:
      return <FolderIcon />;
  }
};

// Login Component
function LoginDialog({ open, onClose, onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        onLogin(data.user);
        onClose();
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Login to FlexFTP</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField
            autoFocus
            margin="dense"
            label="Username"
            fullWidth
            variant="outlined"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <TextField
            margin="dense"
            label="Password"
            type="password"
            fullWidth
            variant="outlined"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Box sx={{ mt: 2, p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Demo Credentials:
            </Typography>
            <Typography variant="body2">User: demo_user / password123</Typography>
            <Typography variant="body2">Admin: demo_admin / admin123</Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={20} /> : 'Login'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

// Media Player Component
function MediaPlayer({ open, onClose, file, streamUrl }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{file?.name}</DialogTitle>
      <DialogContent>
        {file?.type === 'video' ? (
          <video controls width="100%" style={{ maxHeight: '400px' }}>
            <source src={streamUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        ) : file?.type === 'audio' ? (
          <audio controls width="100%">
            <source src={streamUrl} type="audio/mpeg" />
            Your browser does not support the audio tag.
          </audio>
        ) : (
          <Typography>Preview not available for this file type.</Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

// Updated DownloadProgressItem component
function DownloadProgressItem({ download, onPause, onResume, onCancel }) {
  const [showTcpStats, setShowTcpStats] = useState(false);

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'error':
        return 'error';
      case 'paused':
        return 'warning';
      case 'downloading':
        return 'info';
      case 'pending':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircleIcon />;
      case 'error':
        return <ErrorIcon />;
      case 'paused':
        return <PauseIcon />;
      case 'downloading':
        return <DownloadIcon />;
      case 'pending':
        return <HourglassEmptyIcon />;
      default:
        return <DownloadIcon />;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const isTcpDownload = download.protocol === 'tcp-rdt';
  const rdtStats = download.rdtStats || {};
  
  // Calculate progress percentage
  const progressPercent = Math.min(Math.max(download.progress || 0, 0), 100);
  const downloadedBytes = download.downloaded || 0;
  const totalBytes = download.fileSize || 0;
  const speed = download.speed || '0 B/s';

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Stack spacing={2}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="subtitle1" noWrap sx={{ maxWidth: '50%' }}>
              {download.filename}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              {isTcpDownload && (
                <Chip
                  icon={<NetworkIcon />}
                  label="TCP-RDT"
                  color="primary"
                  size="small"
                  variant="outlined"
                />
              )}
              <Chip
                icon={getStatusIcon(download.status)}
                label={download.status}
                color={getStatusColor(download.status)}
                size="small"
              />
            </Stack>
          </Box>

          <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="body2" color="text.secondary">
                {progressPercent.toFixed(1)}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {speed}
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={progressPercent}
              sx={{ 
                height: 8, 
                borderRadius: 4,
                backgroundColor: 'rgba(0,0,0,0.1)',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 4,
                }
              }}
            />
          </Box>

          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="caption" color="text.secondary">
              {formatFileSize(downloadedBytes)} / {formatFileSize(totalBytes)}
            </Typography>

            <Stack direction="row" spacing={1}>
              {isTcpDownload && (
                <Tooltip title="Show TCP RDT Statistics">
                  <IconButton
                    size="small"
                    onClick={() => setShowTcpStats(!showTcpStats)}
                    color="primary"
                  >
                    {showTcpStats ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  </IconButton>
                </Tooltip>
              )}
              
              {download.status === 'downloading' && (
                <IconButton
                  size="small"
                  onClick={() => onPause(download.id)}
                  color="warning"
                >
                  <PauseIcon />
                </IconButton>
              )}

              {download.status === 'paused' && (
                <IconButton
                  size="small"
                  onClick={() => onResume(download.id)}
                  color="success"
                >
                  <PlayArrowIcon />
                </IconButton>
              )}

              {download.status !== 'completed' && (
                <IconButton
                  size="small"
                  onClick={() => onCancel(download.id)}
                  color="error"
                >
                  <CancelIcon />
                </IconButton>
              )}
            </Stack>
          </Box>

          {/* TCP RDT Statistics Section */}
          {isTcpDownload && (
            <Collapse in={showTcpStats}>
              <Box>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="subtitle2" color="primary" gutterBottom>
                  <NetworkIcon sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                  TCP RDT Statistics
                </Typography>
                
                <Grid container spacing={2}>
                  {/* Packet Statistics */}
                  <Grid item xs={12} sm={6}>
                    <Card variant="outlined" sx={{ p: 1.5 }}>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Packet Statistics
                      </Typography>
                      <Stack spacing={0.5} sx={{ mt: 1 }}>
                        <Box display="flex" justifyContent="space-between">
                          <Typography variant="body2">Transmitted:</Typography>
                          <Typography variant="body2" fontWeight="bold">
                            {rdtStats.packetsTransmitted || 0}
                          </Typography>
                        </Box>
                        <Box display="flex" justifyContent="space-between">
                          <Typography variant="body2">Received:</Typography>
                          <Typography variant="body2" fontWeight="bold">
                            {rdtStats.packetsReceived || 0}
                          </Typography>
                        </Box>
                        <Box display="flex" justifyContent="space-between">
                          <Typography variant="body2" color="warning.main">Retransmitted:</Typography>
                          <Typography variant="body2" fontWeight="bold" color="warning.main">
                            {rdtStats.packetsRetransmitted || 0}
                          </Typography>
                        </Box>
                        <Box display="flex" justifyContent="space-between">
                          <Typography variant="body2" color="info.main">Duplicate ACKs:</Typography>
                          <Typography variant="body2" fontWeight="bold" color="info.main">
                            {rdtStats.duplicateAcks || 0}
                          </Typography>
                        </Box>
                      </Stack>
                    </Card>
                  </Grid>

                  {/* Network Performance */}
                  <Grid item xs={12} sm={6}>
                    <Card variant="outlined" sx={{ p: 1.5 }}>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Network Performance
                      </Typography>
                      <Stack spacing={0.5} sx={{ mt: 1 }}>
                        <Box display="flex" justifyContent="space-between">
                          <Typography variant="body2">
                            <TimelineIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                            Avg RTT:
                          </Typography>
                          <Typography variant="body2" fontWeight="bold">
                            {rdtStats.averageRTT || 0}ms
                          </Typography>
                        </Box>
                        <Box display="flex" justifyContent="space-between">
                          <Typography variant="body2">
                            <SpeedIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                            Throughput:
                          </Typography>
                          <Typography variant="body2" fontWeight="bold">
                            {formatFileSize(rdtStats.throughput || 0)}/s
                          </Typography>
                        </Box>
                        <Box display="flex" justifyContent="space-between">
                          <Typography variant="body2" color="error.main">
                            <RefreshIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                            Timeouts:
                          </Typography>
                          <Typography variant="body2" fontWeight="bold" color="error.main">
                            {rdtStats.timeouts || 0}
                          </Typography>
                        </Box>
                        <Box display="flex" justifyContent="space-between">
                          <Typography variant="body2">Error Rate:</Typography>
                          <Typography variant="body2" fontWeight="bold">
                            {((rdtStats.errorRate || 0) * 100).toFixed(2)}%
                          </Typography>
                        </Box>
                      </Stack>
                    </Card>
                  </Grid>

                  {/* Window & Congestion Control */}
                  <Grid item xs={12}>
                    <Card variant="outlined" sx={{ p: 1.5 }}>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Window & Congestion Control
                      </Typography>
                      <Grid container spacing={2} sx={{ mt: 0.5 }}>
                        <Grid item xs={6}>
                          <Box display="flex" justifyContent="space-between">
                            <Typography variant="body2">Window Size:</Typography>
                            <Typography variant="body2" fontWeight="bold">
                              {rdtStats.windowSize || 0} packets
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={6}>
                          <Box display="flex" justifyContent="space-between">
                            <Typography variant="body2">Congestion Window:</Typography>
                            <Typography variant="body2" fontWeight="bold">
                              {rdtStats.congestionWindow || 0} packets
                            </Typography>
                          </Box>
                        </Grid>
                      </Grid>
                    </Card>
                  </Grid>

                  {/* Connection Info */}
                  <Grid item xs={12}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="caption" color="text.secondary">
                        Last Updated: {rdtStats.lastUpdate ? 
                          new Date(rdtStats.lastUpdate).toLocaleTimeString() : 'Never'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Elapsed Time: {formatDuration(Date.now() - (download.startTime || Date.now()))}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            </Collapse>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}



// Enhanced DownloadManager with TCP support
/*function DownloadManager({ token }) {
  const [downloads, setDownloads] = useState([]);
  const [error, setError] = useState('');

  const fetchDownloads = useCallback(async () => {
    if (!token) return;
    
    try {
      const response = await fetch('http://localhost:5000/api/downloads', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('DownloadManager - Fetched downloads:', data);
        setDownloads(Array.isArray(data) ? data : []);
      } else {
        console.error('Failed to fetch downloads:', response.status);
        setError(`Failed to fetch downloads: ${response.status}`);
      }
    } catch (err) {
      console.error('Error fetching downloads:', err);
      setError(`Error fetching downloads: ${err.message}`);
    }
  }, [token]);

  // Poll more frequently for active downloads
  useEffect(() => {
    if (!token) return;
    
    const interval = setInterval(() => {
      fetchDownloads();
    }, 1000); // Poll every second for active downloads
    
    return () => clearInterval(interval);
  }, [fetchDownloads, token]);

  // Initial fetch
  useEffect(() => {
    fetchDownloads();
  }, [fetchDownloads]);

  

  const calculateSpeed = (oldDownloaded, newDownloaded, lastUpdate) => {
    const timeDiff = (Date.now() - lastUpdate) / 1000; // seconds
    const byteDiff = newDownloaded - oldDownloaded;
    const speed = timeDiff > 0 ? byteDiff / timeDiff : 0;
    return formatFileSize(speed) + '/s';
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Enhanced pause function - handles both HTTP and TCP
  const pauseDownload = async (downloadId) => {
    try {
      const download = downloads.find(d => d.id === downloadId);
      
      if (download?.protocol === 'tcp-rdt') {
        // TCP pause
        const ws = window.tcpConnections?.get(downloadId);
        if (ws) {
          ws.send(JSON.stringify({ type: 'PAUSE' }));
        }
      } else {
        // HTTP pause
        const response = await fetch(`http://localhost:5000/api/download/${downloadId}/pause`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error(`Failed to pause download: ${response.status}`);
        }
      }

      // Update local state immediately
      setDownloads(prev => prev.map(d => 
        d.id === downloadId ? { ...d, status: 'paused' } : d
      ));
    } catch (err) {
      setError('Failed to pause download');
      console.error('Error pausing download:', err);
    }
  };

  // Enhanced resume function - handles both HTTP and TCP
  const resumeDownload = async (downloadId) => {
    try {
      const download = downloads.find(d => d.id === downloadId);
      
      if (download?.protocol === 'tcp-rdt') {
        // TCP resume
        const ws = window.tcpConnections?.get(downloadId);
        if (ws) {
          ws.send(JSON.stringify({ type: 'RESUME' }));
        }
      } else {
        // HTTP resume
        const response = await fetch(`http://localhost:5000/api/download/${downloadId}/resume`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          console.log('Resume response:', data);
          
          // Trigger actual download resume
          const downloadUrl = `http://localhost:5000/api/download-file/${downloadId}`;
          
          if (download) {
            // Create range request to resume from where we left off
            const response = await fetch(downloadUrl, {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Range': `bytes=${download.downloaded}-`
              }
            });
            
            if (response.ok) {
              const blob = await response.blob();
              const objectUrl = URL.createObjectURL(blob);
              
              const link = document.createElement('a');
              link.href = objectUrl;
              link.download = download.filename;
              link.style.display = 'none';
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              
              setTimeout(() => URL.revokeObjectURL(objectUrl), 100);
            }
          }
        } else {
          throw new Error(`Failed to resume download: ${response.status}`);
        }
      }

      // Update local state immediately
      setDownloads(prev => prev.map(d => 
        d.id === downloadId ? { ...d, status: 'downloading' } : d
      ));
    } catch (err) {
      setError('Failed to resume download');
      console.error('Error resuming download:', err);
    }
  };

  // Enhanced cancel function - handles both HTTP and TCP
  const cancelDownload = async (downloadId) => {
    try {
      const download = downloads.find(d => d.id === downloadId);
      
      if (download?.protocol === 'tcp-rdt') {
        // TCP cancel
        const ws = window.tcpConnections?.get(downloadId);
        if (ws) {
          ws.send(JSON.stringify({ type: 'CANCEL' }));
          ws.close();
          window.tcpConnections.delete(downloadId);
        }
      } else {
        // HTTP cancel
        const response = await fetch(`http://localhost:5000/api/download/${downloadId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error(`Failed to cancel download: ${response.status}`);
        }
      }

      setDownloads(prev => prev.filter(d => d.id !== downloadId));
    } catch (err) {
      setError('Failed to cancel download');
      console.error('Error canceling download:', err);
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Download Progress
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      
      <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
        Downloads found: {downloads.length}
      </Typography>
      
      {downloads.length === 0 ? (
        <Box textAlign="center" py={4}>
          <Typography variant="body2" color="text.secondary">
            No active downloads
          </Typography>
        </Box>
      ) : (
        <Box>
          {downloads.map((download) => (
            <DownloadProgressItem
              key={download.id}
              download={download}
              onPause={pauseDownload}
              onResume={resumeDownload}
              onCancel={cancelDownload}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}*/

//import React, { useState, useEffect } from 'react';




function FileList() {
  //const classes = useStyles();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const response = await fetch('/api/files');
        if (!response.ok) {
          throw new Error('Failed to fetch files');
        }
        const data = await response.json();
        setFiles(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFiles();
  }, []);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  

  if (error) {
    return (
      <Typography color="error" style={{ padding: 16 }}>
        Error: {error}
      </Typography>
    );
  }

  if (files.length === 0) {
    return (
      <Typography style={{ padding: 16 }}>
        No files found in downloads directory.
      </Typography>
    );
  }

  return (
    <List >
      {files.map((file, index) => (
        <ListItem key={index} button>
          <ListItemIcon>
            
          </ListItemIcon>
          <ListItemText
            primary={file.name}
            secondary={`${formatFileSize(file.size)} - ${new Date(file.lastModified).toLocaleString()}`}
          />
          {/* Add download button or other actions if needed */}
        </ListItem>
      ))}
    </List>
  );
}

// Fixed DownloadManager - Only handles HTTP downloads
function DownloadManager({ token }) {
  const [downloads, setDownloads] = useState([]);
  const [error, setError] = useState('');

  const fetchDownloads = useCallback(async () => {
    if (!token) return;
    
    try {
      const response = await fetch('http://localhost:5000/api/downloads', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('DownloadManager - Fetched downloads:', data);
        
        // Only handle HTTP downloads - let TcpRdtProgress handle TCP-RDT
        const httpDownloads = Array.isArray(data) ? 
          data.filter(d => d && d.protocol !== 'tcp-rdt') : [];
        
        setDownloads(httpDownloads);
      } else {
        console.error('Failed to fetch downloads:', response.status);
        setError(`Failed to fetch downloads: ${response.status}`);
      }
    } catch (err) {
      console.error('Error fetching downloads:', err);
      setError(`Error fetching downloads: ${err.message}`);
    }
  }, [token]);

  // Poll for HTTP downloads only
  useEffect(() => {
    if (!token) return;
    
    const interval = setInterval(() => {
      fetchDownloads();
    }, 1000);
    
    return () => clearInterval(interval);
  }, [fetchDownloads, token]);

  useEffect(() => {
    fetchDownloads();
  }, [fetchDownloads]);

  const calculateSpeed = (oldDownloaded, newDownloaded, lastUpdate) => {
    const timeDiff = (Date.now() - lastUpdate) / 1000;
    const byteDiff = newDownloaded - oldDownloaded;
    const speed = timeDiff > 0 ? byteDiff / timeDiff : 0;
    return formatFileSize(speed) + '/s';
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // HTTP-only pause function
  const pauseDownload = async (downloadId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/download/${downloadId}/pause`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to pause download: ${response.status}`);
      }

      setDownloads(prev => prev.map(d => 
        d.id === downloadId ? { ...d, status: 'paused' } : d
      ));
    } catch (err) {
      setError('Failed to pause download');
      console.error('Error pausing download:', err);
    }
  };

  // HTTP-only resume function
  const resumeDownload = async (downloadId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/download/${downloadId}/resume`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Resume response:', data);
        
        const download = downloads.find(d => d.id === downloadId);
        const downloadUrl = `http://localhost:5000/api/download-file/${downloadId}`;
        
        if (download) {
          const response = await fetch(downloadUrl, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Range': `bytes=${download.downloaded}-`
            }
          });
          
          if (response.ok) {
            const blob = await response.blob();
            const objectUrl = URL.createObjectURL(blob);
            
            const link = document.createElement('a');
            link.href = objectUrl;
            link.download = download.filename;
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            setTimeout(() => URL.revokeObjectURL(objectUrl), 100);
          }
        }
      } else {
        throw new Error(`Failed to resume download: ${response.status}`);
      }

      setDownloads(prev => prev.map(d => 
        d.id === downloadId ? { ...d, status: 'downloading' } : d
      ));
    } catch (err) {
      setError('Failed to resume download');
      console.error('Error resuming download:', err);
    }
  };

  // HTTP-only cancel function
  const cancelDownload = async (downloadId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/download/${downloadId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to cancel download: ${response.status}`);
      }

      setDownloads(prev => prev.filter(d => d.id !== downloadId));
    } catch (err) {
      setError('Failed to cancel download');
      console.error('Error canceling download:', err);
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        HTTP Downloads
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      
      <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
        HTTP Downloads found: {downloads.length}
      </Typography>
      
      {downloads.length === 0 ? (
        <Box textAlign="center" py={4}>
          <Typography variant="body2" color="text.secondary">
            No active HTTP downloads
          </Typography>
        </Box>
      ) : (
        <Box>
          {downloads.map((download) => (
            <DownloadProgressItem
              key={download.id}
              download={download}
              onPause={pauseDownload}
              onResume={resumeDownload}
              onCancel={cancelDownload}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}

// Fixed TCP-RDT Download Progress Component
function TcpRdtProgress({ token }) {
  const [downloads, setDownloads] = useState([]);
   const [expandedItems, setExpandedItems] = useState([]);
  const [wsConnections, setWsConnections] = useState(new Map());

  
  const handleWebSocketMessage = useCallback((downloadId, message) => {
  console.log(`WebSocket message for ${downloadId}:`, message);
  
  setDownloads(prev => prev.map(download => {
    if (download.downloadId !== downloadId) return download;

    let updatedDownload = { ...download };

    switch (message.type) {
      case 'START_CONFIRMED':
        updatedDownload.status = 'downloading';
        updatedDownload.fileSize = message.fileSize;
        updatedDownload.windowSize = message.windowSize;
        break;

      case 'DATA': {
        const calculatedProgress = Math.round((message.position / download.fileSize) * 100);
        const newProgress = Math.max(download.progress, calculatedProgress);
        const newDownloaded = Math.max(download.downloaded, message.position);

        updatedDownload.downloaded = newDownloaded;
        updatedDownload.progress = newProgress;
        updatedDownload.status = 'downloading';
        break;
      }

      case 'COMPLETED':
        updatedDownload.status = 'completed';
        updatedDownload.progress = 100;
        updatedDownload.downloaded = download.fileSize;
        updatedDownload.rdtStats = {
          ...download.rdtStats,
          packetsTransmitted: message.totalPackets,
          packetsReceived: message.totalAcks,
          packetsRetransmitted: message.retransmissions,
          averageRTT: message.averageRTT
        };
        break;

      case 'ERROR':
        updatedDownload.status = 'error';
        updatedDownload.error = message.message;
        break;

      case 'PAUSED':
        updatedDownload.status = 'paused';
        break;

      case 'RESUMED':
        updatedDownload.status = 'downloading';
        break;

      default:
        return download;
    }

    return updatedDownload;
  }));
}, []);

/*const establishWebSocketConnection = useCallback((download) => {
  // Check if a WebSocket connection already exists for this download
  if (wsConnections.has(download.downloadId)) {
    console.log(`WebSocket already exists for download ${download.downloadId}`);
    return; // Reuse the existing connection
  }

  console.log(`Establishing WebSocket for ${download.downloadId}`);
  const ws = new WebSocket(`ws://${window.location.hostname}:5000`);

  ws.onopen = () => {
    console.log(`WebSocket connected for download ${download.downloadId}`);
    ws.send(JSON.stringify({
      type: 'START_DOWNLOAD',
      downloadId: download.downloadId,
      filePath: download.filePath,
      resumeFrom: download.downloaded || 0
    }));
    setWsConnections((prev) => new Map(prev).set(download.downloadId, ws));
  };

  ws.onmessage = (event) => {
    try {
      const message = JSON.parse(event.data);
      console.log(`Received message for ${download.downloadId}:`, message);
      handleWebSocketMessage(download.downloadId, message);

      // Send ACK for DATA packets
      if (message.type === 'DATA') {
        ws.send(JSON.stringify({
          type: 'ACK',
          ackNumber: message.sequenceNumber,
          timestamp: message.timestamp
        }));
      }
    } catch (err) {
      console.error('Error parsing WebSocket message:', err);
    }
  };

  ws.onclose = () => {
    console.log(`WebSocket disconnected for download ${download.downloadId}`);
    setWsConnections((prev) => {
      const newMap = new Map(prev);
      newMap.delete(download.downloadId);
      return newMap;
    });
  };

  ws.onerror = (error) => {
    console.error(`WebSocket error for download ${download.downloadId}:`, error);
  };
}, [handleWebSocketMessage, wsConnections]);*/
  // Fetch downloads and establish connections
  const establishWebSocketConnection = useCallback((download) => {
  const existing = wsConnections.get(download.downloadId);

  // Don't reconnect if connection exists (and not explicitly null)
  if (existing && existing.readyState !== WebSocket.CLOSED) {
    console.log(`WebSocket already exists or connecting for ${download.downloadId}`);
    return;
  }

  console.log(`Establishing WebSocket for ${download.downloadId}`);
  const ws = new WebSocket(`ws://${window.location.hostname}:5000`);

  ws.onopen = () => {
    console.log(`✅ WebSocket connected for ${download.downloadId}`);

    // Send START_DOWNLOAD message
    ws.send(JSON.stringify({
      type: 'START_DOWNLOAD',
      downloadId: download.downloadId,
      filePath: download.filePath,
      resumeFrom: download.downloaded || 0
    }));

    setWsConnections(prev => new Map(prev).set(download.downloadId, ws));
  };

  ws.onmessage = (event) => {
    try {
      const message = JSON.parse(event.data);
      console.log(`⬅️ Received message for ${download.downloadId}:`, message);

      handleWebSocketMessage(download.downloadId, message);

      if (message.type === 'DATA') {
        ws.send(JSON.stringify({
          type: 'ACK',
          ackNumber: message.sequenceNumber,
          timestamp: message.timestamp
        }));
      }
    } catch (err) {
      console.error(`❌ Failed to parse WebSocket message for ${download.downloadId}:`, err);
    }
  };

  ws.onclose = () => {
    console.warn(`⚠️ WebSocket closed for downloadId: ${download.downloadId}`);
    
    setWsConnections(prev => {
      const newMap = new Map(prev);
      newMap.set(download.downloadId, null); // Mark as closed to avoid reconnect loop
      return newMap;
    });

    // Retry after delay
    setTimeout(() => {
      console.log(`🔁 Retrying WebSocket for ${download.downloadId}`);
      establishWebSocketConnection(download);
    }, 5000); // 5s delay
  };

  ws.onerror = (error) => {
    console.error(`❌ WebSocket error for ${download.downloadId}:`, error);
  };
}, [handleWebSocketMessage, wsConnections]);

  const fetchDownloads = useCallback(async () => {
  if (!token) return;

  try {
    const response = await fetch('http://localhost:5000/api/downloads', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.ok) {
      const data = await response.json();
      const tcpRdtDownloads = Array.isArray(data)
        ? data.filter(d => d && d.protocol === 'tcp-rdt')
        : [];

      setDownloads(tcpRdtDownloads);

      tcpRdtDownloads.forEach(download => {
        const existing = wsConnections.get(download.downloadId);

        if (
          (download.status === 'downloading' || download.status === 'pending') &&
          !existing // null or undefined
        ) {
          console.log(`🔌 Will establish new WebSocket for ${download.downloadId}`);
          establishWebSocketConnection(download);
        }
      });
    }
  } catch (err) {
    console.error('Error fetching TCP-RDT downloads:', err);
  }
}, [token, wsConnections, establishWebSocketConnection]);

  const controlDownload = async (downloadId, action) => {
    const ws = wsConnections.get(downloadId);
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: action,
        downloadId
      }));
    }
  };

  const toggleExpanded = (downloadId) => {
    setExpandedItems(prev => 
      prev.includes(downloadId)
        ? prev.filter(id => id !== downloadId)
        : [...prev, downloadId]
    );
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTime = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'downloading': return 'primary';
      case 'completed': return 'success';
      case 'paused': return 'warning';
      case 'error': return 'error';
      case 'pending': return 'info';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'downloading': return <SpeedIcon />;
      case 'completed': return <CheckCircleIcon />;
      case 'paused': return <PauseIcon />;
      case 'error': return <ErrorIcon />;
      case 'pending': return <InfoIcon />;
      default: return <NetworkCheckIcon />;
    }
  };

  useEffect(() => {
    fetchDownloads();
    const interval = setInterval(fetchDownloads, 5000);
    return () => {
      clearInterval(interval);
      // Close all WebSocket connections
      wsConnections.forEach(ws => {
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.close();
        }
      });
    };
  }, [fetchDownloads]);

  if (downloads.length === 0) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <NetworkCheckIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h6" color="text.secondary">
          No TCP-RDT Downloads
        </Typography>
        <Typography variant="body2" color="text.secondary">
          TCP-RDT downloads will appear here with detailed protocol information
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 1 }}>
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <NetworkCheckIcon />
        TCP-RDT Downloads ({downloads.length})
      </Typography>
      
      <List dense>
        {downloads.map((download) => (
          <Card key={download.downloadId} sx={{ mb: 1, borderRadius: 1 }}>
            <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
              {/* Header */}
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
                  {getStatusIcon(download.status)}
                  <Typography variant="subtitle2" noWrap sx={{ maxWidth: 150 }}>
                    {download.filename}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Chip
                    label={download.status}
                    color={getStatusColor(download.status)}
                    size="small"
                  />
                  
                  {download.status === 'downloading' && (
                    <>
                      <IconButton
                        size="small"
                        onClick={() => controlDownload(download.downloadId, 'PAUSE')}
                      >
                        <PauseIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => controlDownload(download.downloadId, 'CANCEL')}
                      >
                        <StopIcon fontSize="small" />
                      </IconButton>
                    </>
                  )}
                  
                  {download.status === 'paused' && (
                    <IconButton
                      size="small"
                      onClick={() => controlDownload(download.downloadId, 'RESUME')}
                    >
                      <PlayArrowIcon fontSize="small" />
                    </IconButton>
                  )}
                  
                  <IconButton
                size="small"
                onClick={() => toggleExpanded(download.downloadId)}
              >
                {expandedItems.includes(download.downloadId) ? <ExpandLess /> : <ExpandMore />}
              </IconButton>
                </Box>
              </Box>

              {/* Progress Bar */}
              <Box sx={{ mb: 1 }}>
                <LinearProgress
                  variant="determinate"
                  value={download.progress || 0}
                  sx={{ height: 6, borderRadius: 3 }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                  <Typography variant="caption">
                    {download.progress || 0}% • {formatBytes(download.downloaded || 0)} / {formatBytes(download.fileSize || 0)}
                  </Typography>
                  <Typography variant="caption">
                    {download.speed || '0 B/s'}
                  </Typography>
                </Box>
              </Box>

              {/* Quick RDT Stats */}
              <Grid container spacing={1} sx={{ mb: 1 }}>
                <Grid item xs={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <DataUsageIcon fontSize="small" color="action" />
                    <Typography variant="caption">
                      Packets: {download.rdtStats?.packetsTransmitted || 0}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <TimelineIcon fontSize="small" color="action" />
                    <Typography variant="caption">
                      RTT: {download.rdtStats?.averageRTT || 0}ms
                    </Typography>
                  </Box>
                </Grid>
              </Grid>

              {/* Expanded Details */}
              <Collapse in={expandedItems.includes(download.downloadId)}>
                <Divider sx={{ my: 1 }} />
                
                {/* Error Display */}
                {download.status === 'error' && download.error && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {download.error}
                  </Alert>
                )}
                
                {/* Detailed RDT Statistics */}
                <Typography variant="subtitle2" gutterBottom>
                  RDT Protocol Statistics
                </Typography>
                
                <Grid container spacing={1} sx={{ mb: 2 }}>
                  <Grid item xs={6}>
                    <Box sx={{ p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Packets Transmitted
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {download.rdtStats?.packetsTransmitted || 0}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box sx={{ p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Packets Received
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {download.rdtStats?.packetsReceived || 0}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box sx={{ p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Retransmissions
                      </Typography>
                      <Typography variant="body2" fontWeight="bold" color="warning.main">
                        {download.rdtStats?.packetsRetransmitted || 0}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box sx={{ p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Timeouts
                      </Typography>
                      <Typography variant="body2" fontWeight="bold" color="error.main">
                        {download.rdtStats?.timeouts || 0}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box sx={{ p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Window Size
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {download.rdtStats?.windowSize || 0}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box sx={{ p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Error Rate
                      </Typography>
                      <Typography variant="body2" fontWeight="bold" color="error.main">
                        {(download.rdtStats?.errorRate || 0).toFixed(2)}%
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                {/* Performance Metrics */}
                <Typography variant="subtitle2" gutterBottom>
                  Performance Metrics
                </Typography>
                
                <Grid container spacing={1}>
                  <Grid item xs={12}>
                    <Box sx={{ p: 1, bgcolor: 'primary.50', borderRadius: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Average RTT
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {download.rdtStats?.averageRTT || 0}ms
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12}>
                    <Box sx={{ p: 1, bgcolor: 'success.50', borderRadius: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Throughput
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {formatBytes(download.rdtStats?.throughput || 0)}/s
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12}>
                    <Box sx={{ p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Elapsed Time
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {formatTime(Date.now() - (download.startTime || Date.now()))}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Collapse>
            </CardContent>
          </Card>
        ))}
      </List>
    </Box>
  );
}


function FileExplorer({ token, onDownloadStart, onPlay, onError, onTcpRdtDownload }) {
  // Updated categories to match backend
  const [categories] = useState(['movies', 'music', 'books']);
  const [selectedCategory, setSelectedCategory] = useState('movies');
  const [categoryData, setCategoryData] = useState({});
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [expandedSubsection, setExpandedSubsection] = useState(null);
  const [debugInfo, setDebugInfo] = useState('');

  // Enhanced error handling function
  const handleApiError = (error, context) => {
    console.error(`Error in ${context}:`, error);
    
    let errorMessage = 'Unknown error occurred';
    
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      errorMessage = 'Network connection failed. Please check your internet connection.';
    } else if (error.name === 'TypeError' && error.message.includes('JSON')) {
      errorMessage = 'Invalid response format from server.';
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    setDebugInfo(`${context}: ${errorMessage}`);
    if (onError) onError(errorMessage);
  };

  // Enhanced load category data with better error handling
  const loadCategoryData = useCallback(async (category) => {
    if (!token) {
      setDebugInfo('No authentication token available');
      return;
    }

    setLoading(true);
    setDebugInfo(`Loading ${category} data...`);
    
    try {
      const url = `http://localhost:5000/api/files/${category}`;
      console.log('Fetching from URL:', url);
      console.log('Using token:', token ? 'Present' : 'Missing');

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        let errorMessage = `HTTP Error: ${response.status}`;
        
        try {
          const errorData = await response.text();
          console.log('Error response body:', errorData);
          
          // Try to parse as JSON for detailed error
          try {
            const jsonError = JSON.parse(errorData);
            errorMessage = jsonError.message || jsonError.error || errorMessage;
          } catch (jsonParseError) {
            // If not JSON, use the text response
            errorMessage = errorData || errorMessage;
          }
        } catch (textError) {
          console.log('Could not read error response body:', textError);
        }

        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('Received data:', data);

      // Handle different response formats
      let subsections = [];
      if (data.subsections) {
        subsections = data.subsections;
      } else if (Array.isArray(data)) {
        subsections = data;
      } else if (data.data && Array.isArray(data.data)) {
        subsections = data.data;
      }

      setCategoryData(prev => ({
        ...prev,
        [category]: subsections
      }));

      setDebugInfo(`Successfully loaded ${subsections.length} subsections for ${category}`);

    } catch (error) {
      handleApiError(error, `Loading ${category} files`);
    } finally {
      setLoading(false);
    }
  }, [token, onError]);

  // Load initial data
  useEffect(() => {
    if (token) {
      loadCategoryData(selectedCategory);
    }
  }, [token, selectedCategory, loadCategoryData]);

  // 1. Fixed handleDownload function in FileExplorer component
const handleDownload = async (category, subfolder, filename) => {
  if (!token) {
    handleApiError(new Error('No authentication token'), 'Download');
    return;
  }

  try {
    // Step 1: Initiate download and get download ID
    const initUrl = `http://localhost:5000/api/download/${category}/${subfolder}/${filename}`;
    console.log('Initiating download:', initUrl);

    const initResponse = await fetch(initUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ resumeFrom: 0 })
    });

    if (!initResponse.ok) {
      let errorMessage = `Download initiation failed: ${initResponse.status}`;
      try {
        const errorText = await initResponse.text();
        errorMessage = errorText || errorMessage;
      } catch (e) {
        console.log('Could not read error response:', e);
      }
      throw new Error(errorMessage);
    }

    const initData = await initResponse.json();
    console.log('Download initiated:', initData);
    
    // Step 2: Start actual download in browser
    if (initData.downloadId) {
      const downloadUrl = `http://localhost:5000/api/download-file/${initData.downloadId}`;
      
      // Create a hidden link and trigger download
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      link.style.display = 'none';
      
      // Set authorization header by creating a new request
      const downloadWithAuth = async () => {
        try {
          const response = await fetch(downloadUrl, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          
          if (!response.ok) {
            throw new Error(`Download failed: ${response.status}`);
          }
          
          // Get the blob and create object URL
          const blob = await response.blob();
          const objectUrl = URL.createObjectURL(blob);
          
          // Update the link and trigger download
          link.href = objectUrl;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          
          // Clean up object URL
          setTimeout(() => URL.revokeObjectURL(objectUrl), 100);
          
        } catch (error) {
          console.error('Download error:', error);
          handleApiError(error, 'Download');
        }
      };
      
      // Start the download
      downloadWithAuth();
      
      // Notify parent component about download start
      if (onDownloadStart) {
        onDownloadStart(initData.downloadId);
      }
      
      setDebugInfo(`Download started: ${filename}`);
    }
    
  } catch (error) {
    handleApiError(error, 'Download');
  }
};





  // Enhanced delete function
  const handleDelete = async (category, subfolder, filename) => {
    if (!window.confirm(`Are you sure you want to delete ${filename}?`)) return;

    if (!token) {
      handleApiError(new Error('No authentication token'), 'Delete');
      return;
    }

    try {
      const url = `/api/files/${category}/${subfolder}/${filename}`;
      console.log('Deleting from URL:', url);

      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        let errorMessage = `Delete failed: ${response.status}`;
        try {
          const errorText = await response.text();
          errorMessage = errorText || errorMessage;
        } catch (e) {
          console.log('Could not read error response:', e);
        }
        throw new Error(errorMessage);
      }

      setDebugInfo(`File deleted: ${filename}`);
      // Reload the category data
      loadCategoryData(selectedCategory);
    } catch (error) {
      handleApiError(error, 'Delete');
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'movies': return '🎬';
      case 'music': return '🎵';
      case 'books': return '📚';
      default: return '📁';
    }
  };

  const handleSubsectionClick = (idx) => {
    setExpandedSubsection(expandedSubsection === idx ? null : idx);
  };

  const handlePlayFile = (file, subfolder) => {
    if (onPlay) {
      onPlay(file, selectedCategory, subfolder);
    }
  };
  const [downloading, setDownloading] = useState({});
  const { enqueueSnackbar } = useSnackbar();
  // Example for FileList component:
const handleTcpRdtDownload = async (file) => {
  try {
    setDownloading(prev => ({ ...prev, [file.name]: true }));
    
    const response = await fetch(`http://localhost:5000/api/download/tcp/${file.category}/${file.subfolder}/${file.name}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ resumeFrom: 0 })
    });

    if (!response.ok) {
      throw new Error('Failed to initiate download');
    }

    const data = await response.json();
    
    enqueueSnackbar(`TCP-RDT download started for ${file.name}`, { 
      variant: 'success' 
    });
  } catch (err) {
    enqueueSnackbar(`Failed to start TCP-RDT download: ${err.message}`, { 
      variant: 'error' 
    });
  } finally {
    setDownloading(prev => ({ ...prev, [file.name]: false }));
  }
};
  

  // Filter subsections based on search
  const currentSubsections = categoryData[selectedCategory] || [];
  const filteredSubsections = currentSubsections.filter(sub => {
    if (!sub || !sub.label) return false;
    
    const matchesLabel = sub.label.toLowerCase().includes(search.toLowerCase());
    const matchesFile = sub.files?.some(f => 
      f && f.name && f.name.toLowerCase().includes(search.toLowerCase())
    );
    
    return matchesLabel || matchesFile;
  });

  return (
    <Box>
      {/* Debug Information Panel (only show if there's debug info) */}
      {debugInfo && (
        <Alert 
          severity="info" 
          sx={{ mb: 2 }}
          action={
            <IconButton
              color="inherit"
              size="small"
              onClick={() => setDebugInfo('')}
            >
              <CloseIcon fontSize="inherit" />
            </IconButton>
          }
        >
          <AlertTitle>Debug Info</AlertTitle>
          {debugInfo}
        </Alert>
      )}

      {/* Refresh Button */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">
          File Explorer
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={() => loadCategoryData(selectedCategory)}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {/* Search Bar */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search files..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      {/* Category Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs 
          value={categories.indexOf(selectedCategory)} 
          onChange={(e, newValue) => setSelectedCategory(categories[newValue])}
          variant="fullWidth"
        >
          {categories.map((category) => (
            <Tab
              key={category}
              label={category.charAt(0).toUpperCase() + category.slice(1)}
              icon={getCategoryIcon(category)}
              iconPosition="start"
            />
          ))}
        </Tabs>
      </Paper>

      {/* Loading State */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
          <Typography variant="body2" sx={{ ml: 2 }}>
            Loading {selectedCategory} files...
          </Typography>
        </Box>
      ) : (
        <Box>
          {filteredSubsections.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="h6" color="text.secondary">
                {currentSubsections.length === 0 ? 'No files found' : 'No files match your search'}
              </Typography>
              {currentSubsections.length === 0 && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Try refreshing or check your backend connection
                </Typography>
              )}
            </Paper>
          ) : (
            filteredSubsections.map((subsection, idx) => (
              <Card key={idx} sx={{ mb: 2 }}>
                <CardContent>
                  <Box
                    sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                    onClick={() => handleSubsectionClick(idx)}
                  >
                    <Typography variant="h6">{subsection.label}</Typography>
                    <IconButton>
                      {expandedSubsection === idx ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    </IconButton>
                  </Box>
                  
                  <Collapse in={expandedSubsection === idx}>
                    <Box sx={{ mt: 2 }}>
                      {!subsection.files || subsection.files.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                          No files in this section
                        </Typography>
                      ) : (
                        <List>
                          {subsection.files.map((file, fileIdx) => {
                            if (!file) return null;
                            
                            return (
                              <ListItem
                                key={fileIdx}
                                divider
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  p: 2,
                                  '&:hover': { bgcolor: 'action.hover' }
                                }}
                              >
                                <ListItemText
                                  primary={file.name || 'Unknown file'}
                                  secondary={
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                      <Typography variant="caption" color="text.secondary">
                                        {file.size || 'Unknown size'}
                                      </Typography>
                                      <Typography variant="caption" color="text.secondary">
                                        {file.type || 'Unknown type'}
                                      </Typography>
                                    </Box>
                                  }
                                />
                                
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                  {(file.type === 'video' || file.type === 'audio') && (
                                    <IconButton
                                      onClick={() => handlePlayFile(file, subsection.label)}
                                      color="primary"
                                    >
                                      <PlayArrowIcon />
                                    </IconButton>
                                  )}
                                  
                                  <Button
                                    variant="contained"
                                    size="small"
                                    startIcon={<DownloadIcon />}
                                    onClick={() => handleDownload(selectedCategory, subsection.label, file.name)}
                                  >
                                    HTTP
                                  </Button>
                                  
<Tooltip title="Download with TCP-RDT Protocol">
  <IconButton
    onClick={() => onTcpRdtDownload({ ...file, category: selectedCategory, subfolder: subsection.label })}

    disabled={downloading[file.name]}
    color="secondary"
  >
    <NetworkCheck />
  </IconButton>
</Tooltip>
                                  
                                  <IconButton
                                    onClick={() => handleDelete(selectedCategory, subsection.label, file.name)}
                                    color="error"
                                  >
                                    <DeleteIcon />
                                  </IconButton>
                                </Box>
                              </ListItem>
                            );
                          })}
                        </List>
                      )}
                    </Box>
                  </Collapse>
                </CardContent>
              </Card>
            ))
          )}
        </Box>
      )}
    </Box>
  );
}



// Updated Sidebar component with TCP-RDT progress
function Sidebar({ open, onClose, token }) {
  const [activeTab, setActiveTab] = useState('downloads');
  const [downloads, setDownloads] = useState([]);
  const [tcpRdtDownloads, setTcpRdtDownloads] = useState([]);

  // Fetch all downloads for badge counts
  const fetchDownloads = useCallback(async () => {
    if (!token) return;
    
    try {
      const response = await fetch('http://localhost:5000/api/downloads', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const allDownloads = Array.isArray(data) ? data : [];
        setDownloads(allDownloads);
        
        // Separate TCP-RDT downloads
        const tcpRdtDownloads = allDownloads.filter(d => 
          d && d.protocol === 'tcp-rdt'
        );
        setTcpRdtDownloads(tcpRdtDownloads);
      }
    } catch (err) {
      console.error('Error fetching downloads for sidebar:', err);
    }
  }, [token]);

  useEffect(() => {
    const interval = setInterval(fetchDownloads, 1000);
    return () => clearInterval(interval);
  }, [fetchDownloads]);

  useEffect(() => {
    fetchDownloads();
  }, [fetchDownloads]);

  // Calculate badge counts
  const activeDownloadCount = downloads.filter(d => 
    d && (d.status === 'downloading' || d.status === 'pending')
  ).length;

  const activeTcpRdtCount = tcpRdtDownloads.filter(d => 
    d && (d.status === 'downloading' || d.status === 'pending')
  ).length;

  return (
    <Drawer
      variant="persistent"
      open={open}
      sx={{
        width: 320,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: {
          width: 320,
          boxSizing: 'border-box'
        }
      }}
    >
      <Toolbar />
      <Box sx={{ overflow: 'auto' }}>
        <List>
          <ListItem
        button
        selected={activeTab === 'files'}
        onClick={() => setActiveTab('files')}
      >
        <ListItemIcon><SaveIcon /></ListItemIcon>
        <ListItemText primary="Saved Offline Files" />
      </ListItem>
      {activeTab === 'files' && <FileList />}
          
          <ListItem
            button
            selected={activeTab === 'downloads'}
            onClick={() => setActiveTab('downloads')}
          >
            <ListItemIcon><DownloadIcon /></ListItemIcon>
            <ListItemText primary="Download Progress" />
            {activeDownloadCount > 0 && (
              <Badge badgeContent={activeDownloadCount} color="primary" />
            )}
          </ListItem>
          
          <ListItem
            button
            selected={activeTab === 'tcp-rdt'}
            onClick={() => setActiveTab('tcp-rdt')}
          >
            <ListItemIcon><NetworkCheckIcon /></ListItemIcon>
            <ListItemText primary="TCP-RDT Downloads" />
            {activeTcpRdtCount > 0 && (
              <Badge badgeContent={activeTcpRdtCount} color="secondary" />
            )}
          </ListItem>
          
          <ListItem
            button
            selected={activeTab === 'notifications'}
            onClick={() => setActiveTab('notifications')}
          >
            <ListItemIcon><NotificationsIcon /></ListItemIcon>
            <ListItemText primary="Notifications" />
          </ListItem>
        </List>
        
        <Divider />
        
        <Box sx={{ height: 'calc(100vh - 200px)', overflow: 'auto' }}>
          {activeTab === 'downloads' && (
            <DownloadManager token={token} />
          )}
          
          {activeTab === 'tcp-rdt' && (
            <TcpRdtProgress token={token} />
          )}
          
          {activeTab === 'files' && (
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Saved Files
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Your offline files will appear here
              </Typography>
            </Box>
          )}
          
          {activeTab === 'notifications' && (
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Notifications
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Download notifications will appear here
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Drawer>
  );
}




function SimpleDownloadManager({ downloads, onPause, onResume, onCancel }) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'error':
        return 'error';
      case 'paused':
        return 'warning';
      default:
        return 'info';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircleIcon />;
      case 'error':
        return <ErrorIcon />;
      case 'paused':
        return <PauseIcon />;
      default:
        return <DownloadIcon />;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Download Progress
      </Typography>
      
      {downloads.length === 0 ? (
        <Box textAlign="center" py={4}>
          <CloudDownloadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
          <Typography variant="body2" color="text.secondary">
            No active downloads
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
            Start a download to see progress here
          </Typography>
        </Box>
      ) : (
        <Box>
          {downloads.map((download) => (
            <DownloadProgressItem
              key={download.id}
              download={download}
              onPause={onPause}
              onResume={onResume}
              onCancel={onCancel}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}



// Upload Dialog Component
function UploadDialog({ open, onClose, onUploadSuccess, category: initialCategory }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSubfolder, setSelectedSubfolder] = useState('');
  const [subfolders, setSubfolders] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');

  // Available categories
  const categories = [
    { value: 'movies', label: 'Movies' },
    { value: 'music', label: 'Music' },
    { value: 'books', label: 'Books' }
  ];

  // Initialize category when dialog opens
  useEffect(() => {
    if (open) {
      // If initialCategory is provided, use it, otherwise reset
      if (initialCategory) {
        setSelectedCategory(initialCategory);
      } else {
        setSelectedCategory('');
      }
      setSelectedSubfolder('');
      setSubfolders([]);
      setError('');
    }
  }, [open, initialCategory]);

  // Load subfolders when category changes
  useEffect(() => {
    if (selectedCategory) {
      console.log('Loading subfolders for category:', selectedCategory);
      loadSubfolders();
    } else {
      setSubfolders([]);
      setSelectedSubfolder('');
    }
  }, [selectedCategory]); 

  const loadSubfolders = async () => {
    if (!selectedCategory) {
      setError('Please select a category first');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Authentication required');
        return;
      }

      console.log('Fetching subfolders from:', `http://localhost:5000/api/subfolders/${selectedCategory}`);
      
      const response = await fetch(`http://localhost:5000/api/subfolders/${selectedCategory}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
      });

      console.log('Subfolders response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('Subfolders data:', data);
        setSubfolders(Array.isArray(data) ? data : []);
        if (data.length > 0) {
          setSelectedSubfolder(data[0]);
        }
        setError('');
      } else {
        const errorText = await response.text();
        console.error('Error loading subfolders:', response.status, errorText);
        setError(`Error loading subfolders: ${response.status}`);
      }
    } catch (error) {
      console.error('Error loading subfolders:', error);
      setError('Network error loading subfolders');
    }
  };

  const handleCategoryChange = (event) => {
    const newCategory = event.target.value;
    setSelectedCategory(newCategory);
    setSelectedSubfolder(''); // Reset subfolder when category changes
    setError('');
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      console.log('File selected:', file.name, file.size);
      setSelectedFile(file);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !selectedSubfolder || !selectedCategory) {
      setError('Please select a category, subfolder, and file');
      return;
    }

    console.log('Starting upload:', {
      file: selectedFile.name,
      category: selectedCategory,
      subfolder: selectedSubfolder
    });

    setUploading(true);
    setUploadProgress(0);
    setError('');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Authentication required');
        setUploading(false);
        return;
      }

      const xhr = new XMLHttpRequest();

      // Track upload progress
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = (e.loaded / e.total) * 100;
          console.log('Upload progress:', progress);
          setUploadProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        console.log('Upload completed, status:', xhr.status);
        console.log('Response:', xhr.responseText);
        
        if (xhr.status === 200) {
          try {
            const response = JSON.parse(xhr.responseText);
            if (onUploadSuccess) {
              onUploadSuccess(response.message || 'Upload successful');
            }
            handleClose();
          } catch (parseError) {
            console.error('Parse error:', parseError);
            setError('Invalid response from server');
          }
        } else {
          try {
            const errorResponse = JSON.parse(xhr.responseText);
            setError(errorResponse.message || `Upload failed with status ${xhr.status}`);
          } catch (parseError) {
            setError(`Upload failed with status ${xhr.status}`);
          }
        }
        setUploading(false);
      });

      xhr.addEventListener('error', () => {
        console.error('Upload network error');
        setError('Network error during upload');
        setUploading(false);
      });

      xhr.addEventListener('abort', () => {
        console.log('Upload aborted');
        setError('Upload cancelled');
        setUploading(false);
      });

      const uploadUrl = `http://localhost:5000/api/upload/${selectedCategory}/${encodeURIComponent(selectedSubfolder)}`;
      console.log('Upload URL:', uploadUrl);
      
      xhr.open('POST', uploadUrl);
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.send(formData);

    } catch (error) {
      console.error('Upload error:', error);
      setError('Upload failed: ' + error.message);
      setUploading(false);
    }
  };

  const handleClose = () => {
    if (!uploading) {
      // Reset form
      setSelectedFile(null);
      setSelectedCategory(initialCategory || '');
      setSelectedSubfolder('');
      setSubfolders([]);
      setUploadProgress(0);
      setError('');
      onClose();
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        Upload File
      </DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        
        {/* Debug info */}
        <Box sx={{ mb: 2, p: 1, bgcolor: 'grey.100', borderRadius: 1 }}>
          <Typography variant="caption">
            Debug: Category={selectedCategory}, Subfolders={subfolders.length}
          </Typography>
        </Box>
        
        {/* Category Selection */}
        <TextField
          select
          label="Category"
          value={selectedCategory}
          onChange={handleCategoryChange}
          fullWidth
          margin="normal"
          required
          disabled={uploading}
          helperText="Select the main category for your file"
        >
          <MenuItem value="">
            <em>Select a category</em>
          </MenuItem>
          {categories.map((cat) => (
            <MenuItem key={cat.value} value={cat.value}>
              {cat.label}
            </MenuItem>
          ))}
        </TextField>

        {/* Subfolder Selection */}
        <TextField
          select
          label="Subfolder"
          value={selectedSubfolder}
          onChange={(e) => setSelectedSubfolder(e.target.value)}
          fullWidth
          margin="normal"
          required
          disabled={!selectedCategory || subfolders.length === 0 || uploading}
          helperText={!selectedCategory ? "Select a category first" : "Select the subfolder within the category"}
        >
          {!selectedCategory ? (
            <MenuItem value="">
              <em>Select a category first</em>
            </MenuItem>
          ) : subfolders.length === 0 ? (
            <MenuItem value="">
              <em>No subfolders available</em>
            </MenuItem>
          ) : (
            subfolders.map((folder) => (
              <MenuItem key={folder} value={folder}>
                {folder}
              </MenuItem>
            ))
          )}
        </TextField>

        {/* File Selection */}
        <Box sx={{ mt: 2, mb: 2 }}>
          <input
            accept="*"
            style={{ display: 'none' }}
            id="file-upload"
            type="file"
            onChange={handleFileChange}
            disabled={uploading}
          />
          <label htmlFor="file-upload">
            <Button
              variant="outlined"
              component="span"
              startIcon={<CloudUploadIcon />}
              fullWidth
              sx={{ py: 2 }}
              disabled={uploading}
            >
              Choose File
            </Button>
          </label>
        </Box>

        {/* Upload Summary */}
        {selectedCategory && selectedSubfolder && (
          <Paper sx={{ p: 2, bgcolor: 'info.light', mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Upload Destination:
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
              {selectedCategory} → {selectedSubfolder}
            </Typography>
          </Paper>
        )}

        {/* Selected File Info */}
        {selectedFile && (
          <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
            <Typography variant="body2" color="text.secondary">
              Selected File:
            </Typography>
            <Typography variant="body1">{selectedFile.name}</Typography>
            <Typography variant="body2" color="text.secondary">
              Size: {formatFileSize(selectedFile.size)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Type: {selectedFile.type || 'Unknown'}
            </Typography>
          </Paper>
        )}

        {/* Upload Progress */}
        {uploading && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Uploading to {selectedCategory}/{selectedSubfolder}... {Math.round(uploadProgress)}%
            </Typography>
            <LinearProgress variant="determinate" value={uploadProgress} />
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={uploading}>
          Cancel
        </Button>
        <Button 
          onClick={handleUpload} 
          variant="contained" 
          disabled={!selectedFile || !selectedSubfolder || !selectedCategory || uploading}
        >
          {uploading ? 'Uploading...' : 'Upload'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function App({ token }) {
  const [user, setUser] = useState(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [uploadOpen, setUploadOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  //const [downloads, setDownloads] = useState([]);
  const [playerOpen, setPlayerOpen] = useState(false);
  const [currentFile, setCurrentFile] = useState(null);
  const [streamUrl, setStreamUrl] = useState('');
  const [currentCategory, setCurrentCategory] = useState('movies');
  const [tcpRdtDownloads, setTcpRdtDownloads] = useState([]);
  // Check for existing token on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (error) {
        console.error('Error parsing user data:', error);
        // Clear corrupted data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  }, []);

  // Fetch downloads periodically
  useEffect(() => {
    if (user) {
      const interval = setInterval(fetchDownloads, 1000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // Fetch downloads from backend
  const fetchDownloads = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    try {
      const response = await fetch('/api/downloads', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setDownloads(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Error fetching downloads:', err);
    }
  };

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const handleDownloadStart = (downloadId) => {
    showSnackbar('Download started', 'success');
    setSidebarOpen(true);
    // Refresh downloads to show the new download
    fetchDownloads();
  };

  const handlePlay = (file, category, subfolder) => {
    const token = localStorage.getItem('token');
    if (!token) {
      showSnackbar('Authentication required', 'error');
      return;
    }

    const url = `/api/stream/${category}/${subfolder}/${file.name}?token=${token}`;
    setCurrentFile(file);
    setStreamUrl(url);
    setPlayerOpen(true);
  };

  

  const pauseDownload = async (downloadId) => {
    if (!downloadId) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const download = downloads.find(d => d.id === downloadId);
      const endpoint = download?.protocol === 'tcp-rdt' 
        ? `/api/download/tcp/${downloadId}/pause`
        : `/api/download/${downloadId}/pause`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        showSnackbar('Download paused', 'info');
        fetchDownloads();
      } else {
        showSnackbar('Failed to pause download', 'error');
      }
    } catch (err) {
      console.error('Error pausing download:', err);
      showSnackbar('Failed to pause download', 'error');
    }
  };

  const resumeDownload = async (downloadId) => {
    if (!downloadId) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const download = downloads.find(d => d.id === downloadId);
      const endpoint = download?.protocol === 'tcp-rdt' 
        ? `/api/download/tcp/${downloadId}/resume`
        : `/api/download/${downloadId}/resume`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        showSnackbar('Download resumed', 'info');
        fetchDownloads();
      } else {
        showSnackbar('Failed to resume download', 'error');
      }
    } catch (err) {
      console.error('Error resuming download:', err);
      showSnackbar('Failed to resume download', 'error');
    }
  };

  const cancelDownload = async (downloadId) => {
    if (!downloadId) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const download = downloads.find(d => d.id === downloadId);
      const endpoint = download?.protocol === 'tcp-rdt' 
        ? `/api/download/tcp/${downloadId}`
        : `/api/download/${downloadId}`;

      const response = await fetch(endpoint, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        showSnackbar('Download cancelled', 'info');
        fetchDownloads();
      } else {
        showSnackbar('Failed to cancel download', 'error');
      }
    } catch (err) {
      console.error('Error cancelling download:', err);
      showSnackbar('Failed to cancel download', 'error');
    }
  };



  // 3. Add a function to initiate TCP-RDT downloads
  /*const startTcpRdtDownload = async (category, subfolder, filename, resumeFrom = 0) => {
    try {
      const response = await fetch(`http://localhost:5000/api/download/tcp/${category}/${subfolder}/${filename}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ resumeFrom })
      });

      if (response.ok) {
        const data = await response.json();
        console.log('TCP-RDT download initiated:', data);
        
        // Optionally, you can add a notification or update UI
        // The TcpRdtProgress component will handle the real-time updates
        
        return data;
      } else {
        throw new Error('Failed to initiate TCP-RDT download');
      }
    } catch (err) {
      console.error('Error starting TCP-RDT download:', err);
      throw err;
    }
  };*/
  const startTcpRdtDownload = async (file) => {
  try {
    await axios.post('http://localhost:5000/api/tcp-download/run', {
      category: file.category,
      subfolder: file.subfolder,
      filename: file.name
    }, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    });

    showSnackbar('TCP Download started in server terminal', 'success');

  } catch (err) {
    showSnackbar('TCP download failed', 'error');
    console.error(err);
  }
};


  // 4. Add a function to handle TCP-RDT download controls
  const controlTcpRdtDownload = async (downloadId, action) => {
    try {
      // This function can be used to send control commands
      // The actual control is handled via WebSocket in TcpRdtProgress component
      console.log(`TCP-RDT ${action} for download ${downloadId}`);
    } catch (err) {
      console.error('Error controlling TCP-RDT download:', err);
    }
  };


  const [downloads, setDownloads] = useState([]);
  const [error, setError] = useState('');

  




  // TCP Download Functions
  const handleTcpDownload = async (category, subfolder, filename) => {
    if (!token) {
      setError('No authentication token');
      return;
    }

    try {
      // Step 1: Initialize TCP download on HTTP server
      const url = `http://localhost:5000/api/download/tcp/${category}/${subfolder}/${filename}`;
      console.log('TCP downloading from URL:', url);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ resumeFrom: 0 })
      });

      if (!response.ok) {
        let errorMessage = `TCP download failed: ${response.status}`;
        try {
          const errorText = await response.text();
          errorMessage = errorText || errorMessage;
        } catch (e) {
          console.log('Could not read error response:', e);
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('TCP download response:', data);
      
      // Add to downloads state immediately
      const newDownload = {
        id: data.downloadId,
        filename: filename,
        status: 'downloading',
        progress: 0,
        downloaded: 0,
        fileSize: data.fileSize || 0,
        speed: '0 B/s',
        protocol: 'tcp-rdt',
        startTime: Date.now(),
        rdtStats: {
          packetsTransmitted: 0,
          packetsReceived: 0,
          packetsRetransmitted: 0,
          duplicateAcks: 0,
          averageRTT: 0,
          throughput: 0,
          timeouts: 0,
          errorRate: 0,
          windowSize: 0,
          congestionWindow: 0,
          lastUpdate: Date.now()
        }
      };
      
      setDownloads(prev => [...prev, newDownload]);
      
      // Step 2: Start TCP client to actually download the file
      await startTcpClient(data, updateDownloadProgress, updateDownloadStatus);
      
    } catch (error) {
      setError(`TCP Download Error: ${error.message}`);
    }
  };

  const calculateSpeed = (oldDownloaded, newDownloaded, lastUpdate) => {
    const timeDiff = (Date.now() - lastUpdate) / 1000; // seconds
    const byteDiff = newDownloaded - oldDownloaded;
    const speed = timeDiff > 0 ? byteDiff / timeDiff : 0;
    return formatFileSize(speed) + '/s';
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // TCP Client implementation using WebSocket as TCP alternative
  // ...existing code...
const startTcpClient = async (downloadData, onProgress, onStatusChange) => {
  const { downloadId, filePath, fileSize, resumeFrom, tcpPort } = downloadData;
  try {
    const ws = new WebSocket(`ws://localhost:${tcpPort}`);
    let receivedChunks = [];
    let receivedBytes = 0;

    ws.onopen = () => {
      console.log('TCP connection established');
      ws.send(JSON.stringify({
        type: 'START_DOWNLOAD',
        filePath,
        downloadId,
        resumeFrom
      }));
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      switch (message.type) {
        case 'START_CONFIRMED':
          console.log('TCP download confirmed:', message);
          break;
        case 'DATA':
          // Buffer the data
          const chunk = Uint8Array.from(atob(message.data), c => c.charCodeAt(0));
          receivedChunks.push(chunk);
          receivedBytes = message.position + chunk.length;
          // Send ACK
          ws.send(JSON.stringify({
            type: 'ACK',
            ackNumber: message.sequenceNumber,
            timestamp: Date.now()
          }));
          // Update progress
          const progress = Math.round((receivedBytes / fileSize) * 100);
          onProgress(downloadId, { downloaded: receivedBytes, progress });
          break;
        case 'COMPLETED':
          // Assemble file and trigger download
          const blob = new Blob(receivedChunks, { type: 'application/octet-stream' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = filePath.split(/[\\/]/).pop();
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(() => URL.revokeObjectURL(url), 100);
          onStatusChange(downloadId, 'completed');
          ws.close();
          break;
        case 'ERROR':
          setError(`TCP Download Error: ${message.message}`);
          ws.close();
          break;
        case 'PAUSED':
          onStatusChange(downloadId, 'paused');
          break;
        case 'RESUMED':
          onStatusChange(downloadId, 'downloading');
          break;
        case 'CANCELLED':
          onStatusChange(downloadId, 'cancelled');
          ws.close();
          break;
        case 'STATS':
          updateRdtStats(downloadId, message.stats);
          break;
      }
    };

    ws.onerror = (error) => {
      console.error('TCP connection error:', error);
      setError(`TCP Connection Error: ${error.message}`);
    };

    ws.onclose = () => {
      console.log('TCP connection closed');
    };

    window.tcpConnections = window.tcpConnections || new Map();
    window.tcpConnections.set(downloadId, ws);

  } catch (error) {
    console.error('Failed to start TCP client:', error);
    setError(`TCP Client Error: ${error.message}`);
  }
};
// ...existing code...

  const handleTcpMessage = (message, downloadId, onProgress, onStatusChange) => {
    switch (message.type) {
      case 'START_CONFIRMED':
        console.log('TCP download confirmed:', message);
        break;
        
      case 'DATA':
        // Handle incoming data packet
        handleDataPacket(message, downloadId, onProgress);
        break;
        
      case 'COMPLETED':
        console.log('TCP download completed:', message);
        onStatusChange(downloadId, 'completed');
        break;
        
      case 'ERROR':
        console.error('TCP download error:', message.message);
        setError(`TCP Download Error: ${message.message}`);
        break;
        
      case 'PAUSED':
        console.log('TCP download paused');
        onStatusChange(downloadId, 'paused');
        break;
        
      case 'RESUMED':
        console.log('TCP download resumed');
        onStatusChange(downloadId, 'downloading');
        break;
        
      case 'CANCELLED':
        console.log('TCP download cancelled');
        onStatusChange(downloadId, 'cancelled');
        break;
        
      case 'STATS':
        // Update RDT statistics
        updateRdtStats(downloadId, message.stats);
        break;
    }
  };

  const handleDataPacket = (message, downloadId, onProgress) => {
    const { sequenceNumber, data, position, fileSize } = message;
    
    // Send ACK back to server
    const ws = window.tcpConnections?.get(downloadId);
    if (ws) {
      ws.send(JSON.stringify({
        type: 'ACK',
        ackNumber: sequenceNumber,
        timestamp: Date.now()
      }));
    }
    
    // Update progress
    const progress = Math.round((position / fileSize) * 100);
    onProgress(downloadId, { downloaded: position, progress });
  };

  const updateDownloadProgress = (downloadId, { downloaded, progress }) => {
    setDownloads(prev => prev.map(d => 
      d.id === downloadId ? { 
        ...d, 
        downloaded, 
        progress,
        speed: calculateSpeed(d.downloaded, downloaded, d.lastUpdate || Date.now())
      } : d
    ));
  };

  const updateDownloadStatus = (downloadId, status) => {
    setDownloads(prev => prev.map(d => 
      d.id === downloadId ? { ...d, status } : d
    ));
  };

  const updateRdtStats = (downloadId, stats) => {
    setDownloads(prev => prev.map(d => 
      d.id === downloadId ? { 
        ...d, 
        rdtStats: {
          ...d.rdtStats,
          ...stats,
          lastUpdate: Date.now()
        }
      } : d
    ));
  };

  const handleUploadSuccess = (message) => {
    showSnackbar(message, 'success');
    // The FileExplorer will handle reloading its own data
  };


  /*const [token, setToken] = useState('');
  const downloadManagerRef = useRef(null);

  return (
    <div>
      <FileExplorer 
        token={token}
        onTcpDownload={(category, subfolder, filename) => {
          // Call the DownloadManager's handleTcpDownload function
          downloadManagerRef.current?.handleTcpDownload(category, subfolder, filename);
        }}
      />
      <DownloadManager 
        ref={downloadManagerRef}
        token={token} 
      />
    </div>
  );*/

  if (!user) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', bgcolor: '#f5f6fa' }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h4" sx={{ mb: 2 }}>FlexFTP</Typography>
          <Typography variant="body1" sx={{ mb: 3 }}>Please login to access your files</Typography>
          <Button
            variant="contained"
            startIcon={<LoginIcon />}
            onClick={() => setLoginOpen(true)}
            size="large"
          >
            Login
          </Button>
        </Paper>
        <LoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} onLogin={handleLogin} />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f5f6fa' }}>
      <Sidebar 
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        token={localStorage.getItem('token')}
        downloads={downloads}
        onPause={pauseDownload}
        onResume={resumeDownload}
        onCancel={cancelDownload}
      />

      <Box sx={{ flexGrow: 1, p: 3, ml: sidebarOpen ? '320px' : 0, transition: 'margin-left 0.3s' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton onClick={() => setSidebarOpen(!sidebarOpen)} sx={{ mr: 2 }}>
              <MenuIcon />
            </IconButton>
            <Typography variant="h4" component="h1">
              FlexFTP
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Badge badgeContent={downloads.filter(d => d && d.status === 'downloading').length} color="primary">
              <IconButton onClick={() => setSidebarOpen(true)}>
                <DownloadIcon />
              </IconButton>
            </Badge>
            
            <Button
              variant="outlined"
              startIcon={<UploadIcon />}
              onClick={() => setUploadOpen(true)}
            >
              Upload
            </Button>
            
            <Button
              variant="outlined"
              startIcon={<LogoutIcon />}
              onClick={handleLogout}
            >
              Logout
            </Button>
          </Box>
        </Box>

        {/* Use FileExplorer component instead of inline file browsing */}
        <FileExplorer 
          token={localStorage.getItem('token')}
          onDownloadStart={handleDownloadStart}
          onPlay={handlePlay}
          onError={(message) => showSnackbar(message, 'error')}
          onTcpRdtDownload={startTcpRdtDownload} // Pass the function
        />
      </Box>

      {/* Media Player Dialog */}
      <Dialog open={playerOpen} onClose={() => setPlayerOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {currentFile?.name || 'Media Player'}
          <IconButton
            onClick={() => setPlayerOpen(false)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {currentFile?.type === 'video' ? (
            <video controls style={{ width: '100%', height: 'auto' }} src={streamUrl}>
              Your browser does not support the video tag.
            </video>
          ) : (
            <audio controls style={{ width: '100%' }} src={streamUrl}>
              Your browser does not support the audio element.
            </audio>
          )}
        </DialogContent>
      </Dialog>

      {/* Upload Dialog */}
<UploadDialog
  open={uploadOpen}
  onClose={() => setUploadOpen(false)}
  onUploadSuccess={handleUploadSuccess}
  //category={currentCategory}
/>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default App;
