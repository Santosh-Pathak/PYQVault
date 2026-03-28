const mongoose = require('mongoose');

let mongoServer;

const connectDB = async () => {
  const maxRetries = 5;
  let retries = 0;

  const connect = async () => {
    let uri = process.env.MONGODB_URI;

    if (!uri || uri.includes('localhost')) {
      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        if (!mongoServer) {
          console.log('Starting in-memory MongoDB server...');
          mongoServer = await MongoMemoryServer.create();
          console.log('In-memory MongoDB server started');
        } else {
          console.log('Reusing existing in-memory MongoDB server...');
        }
        uri = mongoServer.getUri();
      } catch (error) {
        console.warn('Failed to start in-memory MongoDB:', error.message);
        if (!process.env.MONGODB_URI) {
          throw new Error('Please set MONGODB_URI environment variable or install MongoDB locally');
        }
        throw error;
      }
    }

    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    return conn;
  };

  while (retries < maxRetries) {
    try {
      const connection = await connect();
      console.log(`MongoDB Connected: ${connection.connection.host}`);
      return connection;
    } catch (error) {
      retries++;
      console.error(`MongoDB connection attempt ${retries} failed:`, error.message);
      if (retries >= maxRetries) {
        console.error('Max retries reached. Could not connect to MongoDB.');
        throw error;
      }
      const waitTime = Math.pow(2, retries) * 1000;
      console.log(`Retrying in ${waitTime / 1000} seconds...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
};

const disconnectDB = async () => {
  if (mongoServer) {
    await mongoServer.stop();
  }
  await mongoose.disconnect();
};

module.exports = connectDB;
module.exports.disconnectDB = disconnectDB;
