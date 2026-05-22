import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// Product Schema
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: Array, required: true },
  category: { type: String, required: true },
  subCategory: { type: String, required: true },
  sizes: { type: Array, required: true },
  bestseller: { type: Boolean, default: false },
  date: { type: Number, required: true }
});

const Product = mongoose.models.product || mongoose.model('product', productSchema);

const runSeeder = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      console.error('❌ MONGODB_URI is not set in .env file!');
      process.exit(1);
    }

    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('✅ MongoDB Connected!');

    // Read database.json
    const dbFilePath = path.resolve('database.json');
    if (!fs.existsSync(dbFilePath)) {
      console.error('❌ database.json not found!');
      process.exit(1);
    }

    const rawData = fs.readFileSync(dbFilePath, 'utf8');
    const jsonData = JSON.parse(rawData);
    const products = jsonData.products || [];

    if (products.length === 0) {
      console.log('⚠️  No products found in database.json');
      process.exit(0);
    }

    console.log(`📦 Found ${products.length} products in database.json`);
    console.log('🗑️  Clearing existing products from MongoDB...');
    await Product.deleteMany({});

    console.log('🌱 Seeding products into MongoDB...');
    let seededCount = 0;

    for (const prod of products) {
      await Product.create({
        name: prod.name,
        description: prod.description,
        price: Number(prod.price),
        image: Array.isArray(prod.image) ? prod.image : [prod.image],
        category: prod.category,
        subCategory: prod.subCategory,
        sizes: prod.sizes,
        bestseller: prod.bestseller === true,
        date: prod.date || Date.now()
      });
      seededCount++;
      process.stdout.write(`\r   ✔ Seeded ${seededCount}/${products.length} products...`);
    }

    console.log(`\n🎉 Done! ${seededCount} products seeded into MongoDB successfully.`);
    await mongoose.disconnect();
    process.exit(0);

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

runSeeder();
