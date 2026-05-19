const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const mongoURI =
      process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/voting-dapp";

    const conn = await mongoose.connect(mongoURI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.log(
      "💡 Make sure MongoDB is running. Install: https://www.mongodb.com/try/download/community"
    );
    process.exit(1);
  }
};

module.exports = connectDB;
