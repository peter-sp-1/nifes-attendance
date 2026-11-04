import mongoose from "mongoose";

let isConnected = false;

export const isDbConnected = () => isConnected;

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.warn("⚠️ MONGODB_URI not found in environment.");
    console.log("📁 Local offline storage mode ACTIVE (stored in ./data/fellowship_data.json)");
    return;
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 4000 // fast fail if remote cluster is unreachable
    });
    isConnected = true;
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    isConnected = false;
    console.warn(`⚠️ Remote MongoDB unreachable (${error.message}).`);
    console.log("📁 Graceful Fallback: Local offline storage mode ACTIVE (storing in ./data/fellowship_data.json)");
    console.log("💡 The app is 100% operational in local mode! To switch to MongoDB Atlas, update MONGODB_URI in .env with an active cluster string.");
  }
};

export default connectDB;
