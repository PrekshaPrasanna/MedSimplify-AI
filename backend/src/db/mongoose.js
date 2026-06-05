import mongoose from "mongoose";

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/medisimplify_ai";
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });
  const dbName = mongoose.connection?.db?.databaseName || "(unknown)";
  console.log(`MongoDB connected (db: ${dbName})`);
}
