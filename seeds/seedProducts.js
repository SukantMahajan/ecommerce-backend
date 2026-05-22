import fs from 'fs';
import path from 'path';
import { connectDB, db } from '../config/db.js';
import dotenv from 'dotenv';

dotenv.config();

const frontendImagesDir = path.resolve('../ecommerce-main/src/assets/Images');
const frontendProductsPath = path.resolve('../ecommerce-main/src/assets/ShopProducts.js');
const backendUploadsDir = path.resolve('public/uploads');
const tempProductsPath = path.resolve('seeds/tempShopProducts.js');

const runSeeder = async () => {
  try {
    console.log("🌱 Starting Database Seeder...");

    // 1. Ensure public/uploads directory exists
    if (!fs.existsSync(backendUploadsDir)) {
      fs.mkdirSync(backendUploadsDir, { recursive: true });
    }

    // 2. Copy product image assets from frontend to backend
    if (fs.existsSync(frontendImagesDir)) {
      console.log("📸 Copying product image assets from frontend to backend...");
      const files = fs.readdirSync(frontendImagesDir);
      let copiedCount = 0;
      files.forEach(file => {
        if (file.startsWith('p_img') && file.endsWith('.png')) {
          const srcPath = path.join(frontendImagesDir, file);
          const destPath = path.join(backendUploadsDir, file);
          fs.copyFileSync(srcPath, destPath);
          copiedCount++;
        }
      });
      console.log(`✅ Successfully copied ${copiedCount} product image assets!`);
    } else {
      console.log("⚠️  Frontend images directory not found. Skipping image copying.");
    }

    // 3. Connect to Database (MongoDB or fallback local JSON database)
    await connectDB();

    // 4. Check if ShopProducts.js exists
    if (!fs.existsSync(frontendProductsPath)) {
      throw new Error(`Frontend ShopProducts.js not found at ${frontendProductsPath}`);
    }

    console.log("📄 Reading frontend ShopProducts.js...");
    const productsFileContent = fs.readFileSync(frontendProductsPath, 'utf8');

    // 5. Build a temporary ES Module file with a mock "assets" object
    // This dynamically maps assets.p_img1 -> "/uploads/p_img1.png"
    const parsedContent = productsFileContent
      .replace(
        /import\s+\{\s*assets\s*\}\s*from\s*['"].*['"]/,
        `const assets = new Proxy({}, { get: (target, name) => \`/uploads/\${name}.png\` });`
      );

    // Save temporary module
    fs.writeFileSync(tempProductsPath, parsedContent);

    // 6. Dynamically import the products from the temporary module
    const { ShopProducts } = await import('./tempShopProducts.js');

    // Remove temporary file
    if (fs.existsSync(tempProductsPath)) {
      fs.unlinkSync(tempProductsPath);
    }

    if (!ShopProducts || !Array.isArray(ShopProducts)) {
      throw new Error("Failed to load products or products is not an array.");
    }

    console.log(`📦 Loaded ${ShopProducts.length} products. Clearing existing catalog...`);

    // 7. Clear existing products
    await db.Product.deleteMany({}); // Deletes all in Mongoose or JSON DB

    // 8. Insert new products
    let seededCount = 0;
    for (const prod of ShopProducts) {
      // Clean product fields
      const newProduct = {
        name: prod.name,
        description: prod.description,
        price: Number(prod.price),
        // Ensure image array contains the mapped URLs
        image: Array.isArray(prod.image) ? prod.image : [prod.image],
        category: prod.category,
        subCategory: prod.subCategory,
        sizes: prod.sizes,
        bestseller: prod.bestseller === true,
        date: prod.date || Date.now()
      };

      await db.Product.create(newProduct);
      seededCount++;
    }

    console.log(`🎉 Database Seeding Complete! Seeded ${seededCount} products successfully.`);
    process.exit(0);

  } catch (error) {
    console.error("❌ Seeding failed:", error);
    // Cleanup temp file if it exists
    if (fs.existsSync(tempProductsPath)) {
      fs.unlinkSync(tempProductsPath);
    }
    process.exit(1);
  }
};

runSeeder();
