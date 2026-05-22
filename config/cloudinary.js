import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

let isCloudinaryConfigured = false;

if (process.env.CLOUDINARY_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  isCloudinaryConfigured = true;
  console.log("✅ Cloudinary Configured Successfully!");
} else {
  console.log("⚠️  Cloudinary credentials missing in .env. Falling back to local storage serving.");
}

const connectCloudinary = async () => {
  // Configured in-line above
};

export { connectCloudinary, cloudinary, isCloudinaryConfigured };
