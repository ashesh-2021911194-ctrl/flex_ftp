const net = require('net');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

class RDTClient {
  constructor() {
    this.socket = null;
    this.downloads = new Map();
    this.connected = false;
    this.serverHost = 'localhost';
    this.serverPort = 5001;
    this.httpPort = 5000;
    this.authToken = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.estimatedRTT = 100; // Initial estimate
    this.devRTT = 50;
    this.alpha = 0.125; // EWMA factor
    this.beta = 0.25;
  }

  // Connect to TCP server
  connect() {
    return new Promise((resolve, reject) => {
      this.socket = net.createConnection({
        host: this.serverHost,
        port: this.serverPort
      });

      this.socket.on('connect', () => {
        console.log('Connected to RDT TCP Server');
        this.connected = true;
        this.reconnectAttempts = 0;
        resolve();
      });

      this.socket.on('data', (data) => {
        this.handleServerMessage(data);
      });

      this.socket.on('close', () => {
        console.log('Connection to TCP server closed');
        this.connected = false;
        this.attemptReconnect();
      });

      this.socket.on('error', (err) => {
        console.error('TCP connection error:', err);
        this.connected = false;
        reject(err);
      });
    });
  }

  // Attempt to reconnect
  attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
      
      setTimeout(() => {
        this.connect().catch(err => {
          console.error('Reconnection failed:', err);
        });
      }, 5000 * this.reconnectAttempts); // Exponential backoff
    } else {
      console.error('Max reconnection attempts reached');
    }
  }

  // Handle server messages
  handleServerMessage(data) {
    try {
      const messages = data.toString().split('\n').filter(msg => msg.trim());
      
      for (const msgStr of messages) {
        const message = JSON.parse(msgStr);
        this.processServerMessage(message);
      }
    } catch (err) {
      console.error('Error parsing server message:', err);
    }
  }

  // Process server messages
  processServerMessage(message) {
    const { type, downloadId } = message;
    
    switch (type) {
      case 'CONNECTED':
        console.log('Server connection confirmed');
        break;
        
      case 'START_CONFIRMED':
        this.handleStartConfirmed(message);
        break;
        
      case 'DATA':
        this.handleDataPacket(message);
        break;
        
      case 'PROGRESS':
        this.handleProgress(message);
        break;
        
      case 'COMPLETED':
        this.handleCompleted(message);
        break;
        
      case 'ERROR':
        this.handleError(message);
        break;
        
      case 'PAUSED':
        this.handlePaused(message);
        break;
        
      case 'RESUMED':
        this.handleResumed(message);
        break;
        
      case 'CANCELLED':
        this.handleCancelled(message);
        break;
        
      case 'HEARTBEAT':
        this.handleHeartbeat(message);
        break;
        
      case 'STATS':
        this.handleStats(message);
        break;
        
      default:
        console.warn('Unknown message type:', type);
    }
  }

  // Send message to server
  sendMessage(message) {
    if (!this.connected || !this.socket) {
      console.error('Not connected to server');
      return false;
    }
    
    try {
      const data = JSON.stringify(message) + '\n';
      this.socket.write(data);
      return true;
    } catch (err) {
      console.error('Error sending message:', err);
      return false;
    }
  }

  // Login to get auth token
  async login(username, password) {
    try {
      const response = await axios.post(`http://${this.serverHost}:${this.httpPort}/api/login`, {
        username,
        password
      });
      
      this.authToken = response.data.token;
      console.log('Login successful');
      return true;
    } catch (err) {
      console.error('Login failed:', err.response?.data?.message || err.message);
      return false;
    }
  }

  // Start download via HTTP API first, then connect via TCP
  async startDownload(category, subfolder, filename, downloadPath, resumeFrom = 0) {
    if (!this.authToken) {
      console.error('Not authenticated. Please login first.');
      return false;
    }

    try {
      // Call HTTP API to initialize download
      const response = await axios.post(
        `http://${this.serverHost}:${this.httpPort}/api/download/tcp/${category}/${subfolder}/${filename}`,
        { resumeFrom },
        {
          headers: {
            'Authorization': `Bearer ${this.authToken}`
          }
        }
      );

      const { downloadId, fileSize, tcpHost, tcpPort, filePath } = response.data;
      
      // Store download info
      const downloadInfo = {
        downloadId,
        category,
        subfolder,
        filename,
        filePath,
        downloadPath,
        fileSize,
        resumeFrom,
        receivedData: Buffer.alloc(0),
        expectedSequence: 0,
        receivedPackets: new Map(),
        fileStream: null,
        startTime: Date.now(),
        lastProgressUpdate: Date.now(),
        statistics: {
          packetsReceived: 0,
          packetsLost: 0,
          duplicatePackets: 0,
          outOfOrderPackets: 0,
          totalBytes: 0,
          averageRTT: 0,
          throughput: 0
        }
      };

      this.downloads.set(downloadId, downloadInfo);

      // Create download directory if it doesn't exist
      const downloadDir = path.dirname(downloadPath);
      if (!fs.existsSync(downloadDir)) {
        fs.mkdirSync(downloadDir, { recursive: true });
      }

      // Open file stream for writing
      downloadInfo.fileStream = fs.createWriteStream(downloadPath, {
        flags: resumeFrom > 0 ? 'a' : 'w',
        start: resumeFrom
      });

      // Send start download message via TCP
      this.sendMessage({
        type: 'START_DOWNLOAD',
        downloadId,
        filePath,
        resumeFrom
      });

// Add to download object in startDownload()
// (No duplicate ACK logic here; handled in data packet handler if needed)

      console.log(`Started download: ${filename} (${this.formatFileSize(fileSize)})`);
      return downloadId;

    } catch (err) {
      console.error('Failed to start download:', err.response?.data?.message || err.message);
      return false;
    }
  }

  // Handle start confirmation
  handleStartConfirmed(message) {
    const { downloadId, fileSize, resumeFrom, windowSize } = message;
    const download = this.downloads.get(downloadId);
    
    if (download) {
      console.log(`Download confirmed: ${download.filename}`);
      console.log(`File size: ${this.formatFileSize(fileSize)}`);
      console.log(`Resume from: ${this.formatFileSize(resumeFrom)}`);
      console.log(`Window size: ${windowSize}`);
    }
  }

  // Handle data packets
  handleDataPacket(message) {
    const { downloadId, sequenceNumber, data, position, timestamp } = message;
    const download = this.downloads.get(downloadId);
    
    if (!download) {
      console.error('Received data for unknown download:', downloadId);
      return;
    }

    //new
    // Calculate SampleRTT
  const sampleRTT = Date.now() - timestamp;
  
  // Update EstimatedRTT using EWMA
  this.estimatedRTT = (1 - this.alpha) * this.estimatedRTT + this.alpha * sampleRTT;
  this.devRTT = (1 - this.beta) * this.devRTT + this.beta * Math.abs(sampleRTT - this.estimatedRTT);
  
  // Calculate timeout
  const timeout = this.estimatedRTT + 4 * this.devRTT;
  
  // Store timeout for this download
  download.currentTimeout = timeout;

    try {
      // Convert base64 data back to buffer
      const dataBuffer = Buffer.from(data, 'base64');
      
      // Update statistics
      download.statistics.packetsReceived++;
      download.statistics.totalBytes += dataBuffer.length;
      
      // Check for duplicate packets
      if (download.receivedPackets.has(sequenceNumber)) {
        download.statistics.duplicatePackets++;
        console.log(`Duplicate packet received: ${sequenceNumber}`);
      } else {
        download.receivedPackets.set(sequenceNumber, true);
        
        // Check for out-of-order packets
        if (sequenceNumber !== download.expectedSequence) {
          download.statistics.outOfOrderPackets++;
          console.log(`Out-of-order packet: expected ${download.expectedSequence}, got ${sequenceNumber}`);
        }
        
        // Write data to file
        download.fileStream.write(dataBuffer);
        download.expectedSequence = sequenceNumber + 1;
      }
      
      // Send ACK
      /*this.sendMessage({
        type: 'ACK',
        downloadId,
        ackNumber: sequenceNumber,
        timestamp
      });*/

      //new
      // Add to download object in startDownload()
download.duplicateAckCount = 0;
download.lastAckReceived = -1;

// Modify ACK sending logic
this.sendMessage({
  type: 'ACK',
  downloadId,
  ackNumber: sequenceNumber,
  timestamp,
  isDuplicate: sequenceNumber === download.lastAckReceived
});
download.statistics.totalAcks = (download.statistics.totalAcks || 0) + 1;
// Track duplicate ACKs
if (sequenceNumber === download.lastAckReceived) {
  download.duplicateAckCount++;
  if (download.duplicateAckCount >= 3) {
    // Fast retransmit trigger
    this.triggerFastRetransmit(downloadId, sequenceNumber);
  }
} else {
  download.duplicateAckCount = 0;
  download.lastAckReceived = sequenceNumber;
}
      
      // Update progress display
      this.updateDownloadProgress(download);
      
    } catch (err) {
      console.error('Error processing data packet:', err);
      // Send NACK
      this.sendMessage({
        type: 'NACK',
        downloadId,
        sequenceNumber
      });
    }
  }

  triggerFastRetransmit(downloadId, sequenceNumber) {
  console.log(`Fast retransmit triggered for packet ${sequenceNumber + 1}`);

  const download = this.downloads.get(downloadId);
  if (download) {
    download.statistics.retransmissions = (download.statistics.retransmissions || 0) + 1;
  }
  
  this.sendMessage({
    type: 'FAST_RETRANSMIT',
    downloadId,
    sequenceNumber: sequenceNumber + 1
  });
}

  // Handle progress updates
  handleProgress(message) {
    const { downloadId, progress, downloaded, fileSize, speed, rdtStats } = message;
    const download = this.downloads.get(downloadId);
    
    if (download) {
      download.progress = progress;
      download.downloaded = downloaded;
      download.speed = speed;
      download.rdtStats = rdtStats;
      
      // Display progress
      this.displayProgress(download);
    }
  }

  // Handle completion
  handleCompleted(message) {
    const { downloadId, totalPackets, totalAcks, retransmissions, averageRTT } = message;
    const download = this.downloads.get(downloadId);
    
    if (download) {
      download.fileStream.end();
      
      const duration = (Date.now() - download.startTime) / 1000;
      const avgSpeed = download.fileSize / duration;
      
      console.log('\n' + '='.repeat(60));
      console.log(`Download Completed: ${download.filename}`);
      console.log(`File Size: ${this.formatFileSize(download.fileSize)}`);
      console.log(`Duration: ${duration.toFixed(2)}s`);
      console.log(`Average Speed: ${this.formatSpeed(avgSpeed)}`);
      console.log(`Total Packets: ${totalPackets}`);
      console.log(`Total ACKs: ${totalAcks}`);
      console.log(`Retransmissions: ${retransmissions}`);
      console.log(`Average RTT: ${averageRTT.toFixed(2)}ms`);
      console.log(`Packet Loss: ${((totalPackets - totalAcks) / totalPackets * 100).toFixed(2)}%`);
      console.log('='.repeat(60));
// In client display logic
if (download.rdtStats) {
  console.log(
    `Congestion Window: ${download.rdtStats.congestionWindow?.toFixed(2) ?? 'N/A'}\n` +
    `ssthresh: ${download.rdtStats.ssthresh ?? 'N/A'}\n` +
    `Dup ACKs: ${download.rdtStats.dupAcks ?? 'N/A'}`
  );
}
this.downloads.delete(downloadId);
    }
  }

  // Handle errors
  handleError(message) {
    console.error('Server error:', message.message);
  }

  // Handle paused
  handlePaused(message) {
    const { downloadId } = message;
    const download = this.downloads.get(downloadId);
    
    if (download) {
      console.log(`Download paused: ${download.filename}`);
    }
  }

  // Handle resumed
  handleResumed(message) {
    const { downloadId, resumeFrom } = message;
    const download = this.downloads.get(downloadId);
    
    if (download) {
      console.log(`Download resumed: ${download.filename} from ${this.formatFileSize(resumeFrom)}`);
    }
  }

  // Handle cancelled
  handleCancelled(message) {
    const { downloadId } = message;
    const download = this.downloads.get(downloadId);
    
    if (download) {
      download.fileStream.end();
      console.log(`Download cancelled: ${download.filename}`);
      this.downloads.delete(downloadId);
    }
  }

  // Handle heartbeat
  handleHeartbeat(message) {
    // Send heartbeat ACK
    this.sendMessage({
      type: 'HEARTBEAT_ACK',
      timestamp: Date.now()
    });
  }

  // Handle stats
  handleStats(message) {
    const { downloadId, stats } = message;
    console.log(`Stats for ${downloadId}:`, stats);
  }

  // Update download progress
  updateDownloadProgress(download) {
    const now = Date.now();
    if (now - download.lastProgressUpdate > 1000) { // Update every second
      download.lastProgressUpdate = now;
      this.displayProgress(download);
    }
  }

  // Display progress
  displayProgress(download) {
    const progress = download.progress || 0;
    const speed = download.speed || '0 B/s';
    const downloaded = download.downloaded || 0;
    const fileSize = download.fileSize || 0;
    
    // Create progress bar
    const progressBarWidth = 40;
    const filledWidth = Math.round((progress / 100) * progressBarWidth);
    const emptyWidth = progressBarWidth - filledWidth;
    const progressBar = '█'.repeat(filledWidth) + '░'.repeat(emptyWidth);
    
    // Clear line and display progress
    process.stdout.write('\r');
    process.stdout.write(
      `${download.filename} [${progressBar}] ${progress.toFixed(1)}% ` +
      `(${this.formatFileSize(downloaded)}/${this.formatFileSize(fileSize)}) ${speed}`
    );
    
    if (progress >= 100) {
      process.stdout.write('\n');
    }
  }

  // Control download
  async controlDownload(downloadId, action) {
    try {
      const response = await axios.post(
        `http://${this.serverHost}:${this.httpPort}/api/download/control/${downloadId}`,
        { action },
        {
          headers: {
            'Authorization': `Bearer ${this.authToken}`
          }
        }
      );
      
      console.log(response.data.message);
      return true;
    } catch (err) {
      console.error('Control action failed:', err.response?.data?.message || err.message);
      return false;
    }
  }

  // Get download progress from HTTP API
  async getDownloadProgress(downloadId) {
    try {
      const response = await axios.get(
        `http://${this.serverHost}:${this.httpPort}/api/download/progress/${downloadId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.authToken}`
          }
        }
      );
      
      return response.data;
    } catch (err) {
      console.error('Failed to get progress:', err.response?.data?.message || err.message);
      return null;
    }
  }

  // Get all active downloads
  async getActiveDownloads() {
    try {
      const response = await axios.get(
        `http://${this.serverHost}:${this.httpPort}/api/downloads/active`,
        {
          headers: {
            'Authorization': `Bearer ${this.authToken}`
          }
        }
      );
      
      return response.data;
    } catch (err) {
      console.error('Failed to get active downloads:', err.response?.data?.message || err.message);
      return [];
    }
  }

  // Format file size
  formatFileSize(bytes) {
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    
    return `${size.toFixed(2)} ${units[unitIndex]}`;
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

  // Close connection
  close() {
    if (this.socket) {
      this.socket.end();
    }
  }

  // Get connection status
  isConnected() {
    return this.connected;
  }

  // Get download statistics
  getDownloadStats(downloadId) {
    const download = this.downloads.get(downloadId);
    return download ? download.statistics : null;
  }

  // List active downloads
  listActiveDownloads() {
    const activeDownloads = [];
    this.downloads.forEach((download, downloadId) => {
      activeDownloads.push({
        downloadId,
        filename: download.filename,
        progress: download.progress || 0,
        speed: download.speed || '0 B/s',
        fileSize: download.fileSize,
        downloaded: download.downloaded || 0
      });
    });
    return activeDownloads;
  }
}

module.exports = RDTClient;