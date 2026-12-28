import mongoose from "mongoose";


export async function GetMongoConnection() {
  try {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIk1vbmdvREIgY29ubmVjdGluZy4uLiIp__*/;

    await mongoose.connect(process.env.MONGO_URL, {
      serverSelectionTimeoutMS: 5000,
    });

    // console.log("MongoDB Connected Successfully ✅");
    // console.log("Database:", mongoose.connection.name);
    // console.log("Host:", mongoose.connection.host);
    // console.log("Connection State:", mongoose.connection.readyState);

  } catch (error) {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIk1vbmdvREIgQ29ubmVjdGlvbiBGYWlsZWQg4p2MOiIsIGVycm9yLm1lc3NhZ2Up__*/;
    throw error;
  }
}