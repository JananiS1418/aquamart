const dns = require('dns');
const mongoose = require('mongoose');

const connectDB = async (uri = process.env.MONGO_URI) => {
  if (!uri) {
    throw new Error('MONGO_URI is not set in environment variables');
  }

  try {
    return await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  } catch (err) {
    // Windows Node c-ares sometimes fails SRV lookups on local router DNS
    if (err.message?.includes('querySrv ECONNREFUSED')) {
      const servers = (process.env.MONGO_DNS_SERVERS || '8.8.8.8,1.1.1.1')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      dns.setServers(servers);
      return await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    }
    throw err;
  }
};

module.exports = connectDB;
