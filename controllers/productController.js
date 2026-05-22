import { db } from "../config/db.js";
import { cloudinary, isCloudinaryConfigured } from "../config/cloudinary.js";
import fs from "fs";

// @desc    Add new product (Admin only)
// @route   POST /api/product/add
// @access  Private (Admin)
const addProduct = async (req, res, next) => {
  try {
    const { name, description, price, category, subCategory, sizes, bestseller } = req.body;

    // Gather images from request files
    const imageFields = ['image1', 'image2', 'image3', 'image4'];
    const imageFiles = [];
    
    if (req.files) {
      imageFields.forEach(field => {
        if (req.files[field] && req.files[field][0]) {
          imageFiles.push(req.files[field][0]);
        }
      });
    }

    if (imageFiles.length === 0) {
      res.status(400);
      throw new Error("At least one product image is required.");
    }

    const imageUrls = [];

    // Upload images to Cloudinary (or fallback to local static serving paths)
    for (const file of imageFiles) {
      if (isCloudinaryConfigured) {
        try {
          const result = await cloudinary.uploader.upload(file.path, { resource_type: 'image' });
          imageUrls.push(result.secure_url);
          // Delete local temp file
          fs.unlinkSync(file.path);
        } catch (uploadError) {
          console.error("Cloudinary upload failed, falling back to local serve URL:", uploadError.message);
          imageUrls.push(`/uploads/${file.filename}`);
        }
      } else {
        // Store relative path to serve locally
        imageUrls.push(`/uploads/${file.filename}`);
      }
    }

    // Parse sizes from JSON string if sent that way, or keep as array
    let parsedSizes = sizes;
    if (typeof sizes === 'string') {
      try {
        parsedSizes = JSON.parse(sizes);
      } catch (e) {
        // Fallback split if it's comma separated
        parsedSizes = sizes.split(',').map(s => s.trim());
      }
    }

    const productData = {
      name,
      description,
      price: Number(price),
      category,
      subCategory,
      sizes: parsedSizes || [],
      bestseller: bestseller === "true" || bestseller === true,
      image: imageUrls,
      date: Date.now()
    };

    const product = await db.Product.create(productData);

    res.status(201).json({
      success: true,
      message: "Product added successfully!",
      product
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get all products list
// @route   GET /api/product/list
// @access  Public
const listProducts = async (req, res, next) => {
  try {
    const products = await db.Product.find({});
    res.json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove product
// @route   POST /api/product/remove
// @access  Private (Admin)
const removeProduct = async (req, res, next) => {
  try {
    const { id } = req.body;
    
    if (!id) {
      res.status(400);
      throw new Error("Product ID is required to remove.");
    }

    const product = await db.Product.findById(id);
    if (!product) {
      res.status(404);
      throw new Error("Product not found.");
    }

    // Delete local files if served locally
    if (product.image && Array.isArray(product.image)) {
      product.image.forEach(imgUrl => {
        if (imgUrl.startsWith('/uploads/')) {
          const filePath = `./public${imgUrl}`;
          if (fs.existsSync(filePath)) {
            try {
              fs.unlinkSync(filePath);
            } catch (unlinkError) {
              console.error(`Failed to delete local product image: ${filePath}`, unlinkError.message);
            }
          }
        }
      });
    }

    await db.Product.findByIdAndDelete(id);

    res.json({ success: true, message: "Product removed successfully!" });
  } catch (error) {
    next(error);
  }
};

// @desc    Get details of a single product
// @route   POST /api/product/single
// @access  Public
const singleProduct = async (req, res, next) => {
  try {
    const { productId } = req.body; // Support both naming options
    const id = productId || req.body.id;

    if (!id) {
      res.status(400);
      throw new Error("Product ID is required.");
    }

    const product = await db.Product.findById(id);
    if (!product) {
      res.status(404);
      throw new Error("Product not found.");
    }

    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

export { addProduct, listProducts, removeProduct, singleProduct };
