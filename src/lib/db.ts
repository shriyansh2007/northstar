import mongoose from "mongoose";
type Cached = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
declare global { var mongooseCache: Cached | undefined; }
const cached = global.mongooseCache ?? (global.mongooseCache = { conn: null, promise: null });
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing. Add it to .env.local in the project root.");
  if (cached.conn) return cached.conn;
  if (!cached.promise) cached.promise = mongoose.connect(uri, { bufferCommands: false, maxPoolSize: 20, minPoolSize: 2, serverSelectionTimeoutMS: 10000 });
  try { cached.conn = await cached.promise; }
  catch (error) { cached.promise = null; throw error; }
  return cached.conn;
}
