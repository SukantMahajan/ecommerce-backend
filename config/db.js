import mongoose from "mongoose";
import dotenv from "dotenv";
import { jsonDb } from "./jsonDb.js";
import userModel from "../models/userModel.js";
import productModel from "../models/productModel.js";
import orderModel from "../models/orderModel.js";

dotenv.config();

let dbMode = "json";
let User = jsonDb.User;
let Product = jsonDb.Product;
let Order = jsonDb.Order;

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.log("⚠️  No MONGODB_URI found in env. Operating in local JSON file database mode.");
    dbMode = "json";
    return;
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("✅ MongoDB Connected Successfully!");
    dbMode = "mongodb";
    // Point models to mongoose models
    User = userModel;
    Product = productModel;
    Order = orderModel;
  } catch (error) {
    console.error("❌ MongoDB connection failed. Falling back to local JSON database mode.", error.message);
    dbMode = "json";
  }
};

// Dynamic getters so the latest resolved model is always used
export const getModels = () => {
  if (dbMode === "mongodb") {
    return {
      User: userModel,
      Product: productModel,
      Order: orderModel,
      dbMode: "mongodb"
    };
  } else {
    return {
      User: jsonDb.User,
      Product: jsonDb.Product,
      Order: jsonDb.Order,
      dbMode: "json"
    };
  }
};

export { connectDB };
export const db = {
  get User() { return getModels().User; },
  get Product() { return getModels().Product; },
  get Order() { return getModels().Order; },
  get dbMode() { return dbMode; }
};
