import mongoose from 'mongoose'

/**
 * Connects to MongoDB Atlas using the MONGO_URI environment variable.
 * Exits the process if the URI is missing or connection fails.
 */
export async function connectDB() {
  const mongoUri = process.env.MONGO_URI
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in .env')
  }

  const conn = await mongoose.connect(mongoUri)
  console.log(`MongoDB connected: ${conn.connection.host}`)
}
