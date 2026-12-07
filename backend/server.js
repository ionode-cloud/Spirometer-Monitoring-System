const http = require('http');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = require('./config/db');
const { corsOptions } = require('./config/cors');
const authRoutes = require('./routes/authRoutes');
const spirometerRoutes = require('./routes/spirometerRoutes');
const sensorRoutes = require('./routes/sensorRoutes');
const { initSocket } = require('./services/socketService');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
const server = http.createServer(app);

// Trust reverse proxy headers (required for HTTPS / WebSocket behind cloud proxies)
app.set('trust proxy', 1);
app.set('etag', false);

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());

// Prevent browsers or proxies from caching per-user API responses across accounts
app.use('/api', (req, res, next) => {
  res.set({
    'Cache-Control': 'no-store, no-cache, must-revalidate, private',
    Pragma: 'no-cache',
    Expires: '0',
    Vary: 'Authorization',
  });
  next();
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'Smart Spirometer Monitoring & Analysis System API',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/spirometer', spirometerRoutes);
app.use('/api/sensor', sensorRoutes);

app.use(notFound);
app.use(errorHandler);

initSocket(server);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    server.listen(PORT, () => {
      console.log(`Spirometer backend server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app, server };
