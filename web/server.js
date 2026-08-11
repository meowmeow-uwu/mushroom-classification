import { WebSocketServer } from 'ws';
import http from 'http';

const PORT = process.env.PORT || 5001;

// Connection tracking
const webClients = new Set();
const raspiClients = new Set();

// Cache the last detection frame and status
let lastDetection = null;

// Create HTTP server for fallback endpoints and healthchecks
const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // GET /api/status - check server and node statistics
  if (req.method === 'GET' && req.url === '/api/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'online',
      connections: {
        web: webClients.size,
        raspi: raspiClients.size
      },
      hasCachedFrame: !!lastDetection,
      cachedFrameTime: lastDetection ? lastDetection.timestamp : null
    }));
    return;
  }

  // POST /api/detection - HTTP fallback for Raspberry Pi
  if (req.method === 'POST' && req.url === '/api/detection') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body);
        
        // Populate timestamp if missing
        if (!payload.timestamp) {
          payload.timestamp = new Date().toISOString();
        }

        lastDetection = payload;
        
        // Broadcast to all web clients
        broadcastToWeb(payload);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, clientsNotified: webClients.size }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON payload', details: err.message }));
      }
    });
    return;
  }

  // Default fallback route
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found. Mushroom AI WebSocket & API server is running.');
});

// Create WebSocket server attached to HTTP server
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  let clientRole = null;
  console.log('[Server] New WebSocket connection established.');

  // Handle client registration and incoming detections
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message.toString());

      if (data.type === 'register') {
        clientRole = data.role;
        if (clientRole === 'web') {
          webClients.add(ws);
          console.log(`[Server] Web browser client registered. Total: ${webClients.size}`);
          
          // Send last cached frame immediately if available
          if (lastDetection) {
            ws.send(JSON.stringify({
              type: 'detection',
              ...lastDetection,
              isCached: true
            }));
          }
        } else if (clientRole === 'raspi') {
          raspiClients.add(ws);
          console.log(`[Server] Raspberry Pi client registered. Total: ${raspiClients.size}`);
          
          // Broadcast status update to web clients
          broadcastToWeb({ type: 'deviceStatus', online: true });
        }
      } else if (data.type === 'detection') {
        // Feed from Raspberry Pi
        data.timestamp = new Date().toISOString();
        lastDetection = data;
        
        // Broadcast to all web browsers
        broadcastToWeb(data);
      }
    } catch (err) {
      console.error('[Server] Failed to process incoming message:', err.message);
    }
  });

  // Handle disconnection
  ws.on('close', () => {
    if (clientRole === 'web') {
      webClients.delete(ws);
      console.log(`[Server] Web client disconnected. Total: ${webClients.size}`);
    } else if (clientRole === 'raspi') {
      raspiClients.delete(ws);
      console.log(`[Server] Raspberry Pi client disconnected. Total: ${raspiClients.size}`);
      
      // Notify web clients that Pi is offline
      broadcastToWeb({ type: 'deviceStatus', online: false });
    }
  });

  ws.on('error', (err) => {
    console.error('[Server] WebSocket connection error:', err.message);
  });
});

// Broadcast helper for web browsers
function broadcastToWeb(payload) {
  const message = JSON.stringify(payload);
  for (const client of webClients) {
    if (client.readyState === 1) { // OPEN
      client.send(message);
    }
  }
}

// Start the server
server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🍄 Mushroom AI IoT Communication Server`);
  console.log(`📡 WebSocket URL: ws://localhost:${PORT}`);
  console.log(`🌐 HTTP API:       http://localhost:${PORT}`);
  console.log(`=======================================================`);
});
