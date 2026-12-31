import mongoose from "mongoose";

export async function connectDatabase() {
  const connection = await mongoose.connect(process.env.MONGODB_URI);
  console.info(`MongoDB connected: ${connection.connection.host}`);
}
