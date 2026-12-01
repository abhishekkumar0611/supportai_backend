
import mongoose from "mongoose";
import env from "./env.js";

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    const collections =
  await mongoose.connection.db.listCollections().toArray();

  const users = await mongoose.connection.db
  .collection("users")
  .find({})
  .toArray();


console.log(
  "Collections:",
  collections.map((collection) => collection.name)
);

console.log("Registered users:", users.length);
console.log(users.map(({ name, email }) => ({ name, email })));

    console.log("================================");
    console.log("MongoDB connected successfully");
    console.log(`Host: ${connection.connection.host}`);
    console.log(`Database: ${connection.connection.name}`);
    console.log("================================");

    return connection;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
};

export default connectDB;