const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not defined.');
  }

  const conn = await mongoose.connect(uri, {
    dbName: 'Spirometer',
  });

  console.log(`MongoDB connected: ${conn.connection.host} (Database: ${conn.connection.name})`);
  return conn;
};

module.exports = connectDB;
