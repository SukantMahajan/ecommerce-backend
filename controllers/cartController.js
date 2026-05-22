import { db } from "../config/db.js";

// @desc    Add products to user cart
// @route   POST /api/cart/add
// @access  Private (User Auth)
const addToCart = async (req, res, next) => {
  try {
    const { userId, itemId, itemSize } = req.body;

    if (!itemId || !itemSize) {
      res.status(400);
      throw new Error("Product ID and Size are required.");
    }

    const userData = await db.User.findById(userId);
    if (!userData) {
      res.status(404);
      throw new Error("User not found.");
    }

    let cartData = userData.cartData || {};

    if (!cartData[itemId]) {
      cartData[itemId] = {};
    }

    if (cartData[itemId][itemSize]) {
      cartData[itemId][itemSize] += 1;
    } else {
      cartData[itemId][itemSize] = 1;
    }

    await db.User.findByIdAndUpdate(userId, { cartData });

    res.json({ success: true, message: "Added to Cart" });

  } catch (error) {
    next(error);
  }
};

// @desc    Update user cart quantities
// @route   POST /api/cart/update
// @access  Private (User Auth)
const updateCart = async (req, res, next) => {
  try {
    const { userId, itemId, itemSize, quantity } = req.body;

    if (!itemId || !itemSize || quantity === undefined) {
      res.status(400);
      throw new Error("Product ID, Size and Quantity are required.");
    }

    const userData = await db.User.findById(userId);
    if (!userData) {
      res.status(404);
      throw new Error("User not found.");
    }

    let cartData = userData.cartData || {};

    if (!cartData[itemId]) {
      cartData[itemId] = {};
    }

    if (quantity <= 0) {
      delete cartData[itemId][itemSize];
      // Clean up empty product listings in cart
      if (Object.keys(cartData[itemId]).length === 0) {
        delete cartData[itemId];
      }
    } else {
      cartData[itemId][itemSize] = Number(quantity);
    }

    await db.User.findByIdAndUpdate(userId, { cartData });

    res.json({ success: true, message: "Cart Updated" });

  } catch (error) {
    next(error);
  }
};

// @desc    Get user cart data
// @route   POST /api/cart/get
// @access  Private (User Auth)
const getUserCart = async (req, res, next) => {
  try {
    const { userId } = req.body;

    const userData = await db.User.findById(userId);
    if (!userData) {
      res.status(404);
      throw new Error("User not found.");
    }

    const cartData = userData.cartData || {};
    
    res.json({ success: true, cartData });

  } catch (error) {
    next(error);
  }
};

export { addToCart, updateCart, getUserCart };
