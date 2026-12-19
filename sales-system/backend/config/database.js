import mongoose from "mongoose";

let connecting;
let initialized = false;
export default async function connectDatabase() {
  if (connecting) return connecting;
  if (initialized && mongoose.connection.readyState === 1) return mongoose.connection;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured.");
  const connection = mongoose.connection.readyState === 1 ? Promise.resolve() : mongoose.connect(uri, {
    maxPoolSize: 10,
    minPoolSize: 0,
    maxIdleTimeMS: 30000,
    serverSelectionTimeoutMS: 8000,
  });
  connecting = connection.then(async () => {
    // Unique/TTL constraints must be available before accepting job or webhook writes.
    await Promise.all(Object.values(mongoose.models).map(model => model.init()));
    initialized = true;
    return mongoose.connection;
  }).finally(() => { connecting = undefined; });
  return connecting;
}
