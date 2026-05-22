import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { db } from "../config/db.js";

const authUser = async (req, res, next) => {
  const { token } = req.headers;

  if (!token) {
    return res.status(401).json({ success: false, message: "Not Authorized. Login Again." });
  }

  try {
    const token_decode = jwt.verify(token, process.env.JWT_SECRET || "super_secret_jwt_key_12345");
    
    // Stale Token protection: prevent CastError by ensuring ID is a valid ObjectId in mongodb mode
    if (db.dbMode === "mongodb" && !mongoose.Types.ObjectId.isValid(token_decode.id)) {
      return res.status(401).json({ success: false, message: "Session invalid or expired. Please login again." });
    }

    req.body.userId = token_decode.id;
    next();
  } catch (error) {
    console.error("Auth Middleware Error:", error.message);
    res.status(401).json({ success: false, message: "Token is invalid or expired." });
  }
};

export default authUser;
