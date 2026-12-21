import mongoose from "mongoose";


export async function GetMongoConnection() {
  try {
    console.log("MongoDB connecting...");

    await mongoose.connect(process.env.MONGO_URL, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log("MongoDB Connected Successfully ✅");
    console.log("Database:", mongoose.connection.name);
    console.log("Host:", mongoose.connection.host);
    console.log("Connection State:", mongoose.connection.readyState);

  } catch (error) {
    console.log("MongoDB Connection Failed ❌:", error.message);
    throw error;
  }
}