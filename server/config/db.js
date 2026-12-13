const mongoose = require('mongoose');
const { ServerApiVersion } = require('mongodb');

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Returns the current Mongoose connection state in a human-readable format.
 * @returns {{ readyState: number, status: string, host: string | null, name: string | null }}
 */
function getDbStatus() {
  const { readyState, host, name } = mongoose.connection;
  return {
    readyState,
    status: READY_STATE_LABELS[readyState] || 'unknown',
    host: host || null,
    name: name || null,
  };
}

/**
 * Connects to MongoDB using Mongoose with sensible timeouts and Atlas compatibility.
 * @param {string} [uri] - MongoDB connection URI (defaults to process.env.MONGO_URI)
 * @returns {Promise<typeof mongoose>}
 */
async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri || typeof uri !== 'string' || uri.trim().length === 0) {
    throw new Error(
      'MONGO_URI environment variable is missing. Configure server/.env (see server/.env.example).'
    );
  }

  const trimmedUri = uri.trim();
  const options = {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  };

  if (trimmedUri.startsWith('mongodb+srv://')) {
    options.serverApi = {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    };
  }

  const connection = await mongoose.connect(trimmedUri, options);
  return connection;
}

/**
 * Closes the active Mongoose connection cleanly.
 * @returns {Promise<void>}
 */
async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = {
  connectDB,
  disconnectDB,
  getDbStatus,
};
