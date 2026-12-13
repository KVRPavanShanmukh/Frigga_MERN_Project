const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const { connectDB, disconnectDB, getDbStatus } = require('./config/db');
const taskRoutes = require('./routes/taskRoutes');
const { notFoundHandler, errorHandler, AppError } = require('./middleware/errorHandler');

/**
 * Builds the CORS origin allowlist from CLIENT_URL plus local dev defaults.
 */
function buildCorsOptions() {
  const configuredOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const allowedOrigins = new Set([
    ...configuredOrigins,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ]);

  return {
    origin(origin, callback) {
      // Allow requests with no Origin header (curl, server-to-server, automated tests)
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(new AppError(`CORS origin not allowed: ${origin}`, 403));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  };
}

/**
 * Creates and configures the Express application without side effects.
 * @returns {import('express').Express}
 */
function createApp() {
  const app = express();

  app.use(cors(buildCorsOptions()));
  app.use(express.json({ limit: '100kb' }));

  // Health check route verifying both server responsiveness and MongoDB connection state
  app.get('/api/health', (req, res) => {
    const database = getDbStatus();
    const isDbConnected = database.readyState === 1;
    const statusCode = isDbConnected ? 200 : 503;

    res.status(statusCode).json({
      success: isDbConnected,
      status: isDbConnected ? 'OK' : 'DEGRADED',
      message: isDbConnected ? 'Server and database are healthy' : 'Server is running, database disconnected',
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      database,
    });
  });

  // Task API routes
  app.use('/api/tasks', taskRoutes);

  // 404 & centralized error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();

/**
 * Connects to MongoDB and starts the HTTP server.
 */
async function startServer() {
  const port = Number(process.env.PORT) || 5000;

  try {
    await connectDB(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const server = app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });

    const shutdown = async (signal) => {
      console.log(`Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

    return server;
  } catch (error) {
    console.error('Startup failed — MongoDB connection error:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
module.exports.createApp = createApp;
module.exports.startServer = startServer;
