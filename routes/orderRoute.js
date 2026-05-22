import express from "express";
import { 
  placeOrder, 
  placeOrderStripe, 
  placeOrderRazorpay, 
  placeOrderPaypal,
  verifyPaypal,
  cancelOrder,
  userOrders, 
  allOrders, 
  updateStatus 
} from "../controllers/orderController.js";
import authUser from "../middleware/auth.js";
import adminAuth from "../middleware/adminAuth.js";

const orderRouter = express.Router();

// Administrative Order Routes
orderRouter.post("/list", adminAuth, allOrders);
orderRouter.post("/status", adminAuth, updateStatus);

// Customer Checkout Routes
orderRouter.post("/place", authUser, placeOrder);
orderRouter.post("/stripe", authUser, placeOrderStripe);
orderRouter.post("/razorpay", authUser, placeOrderRazorpay);
orderRouter.post("/paypal", authUser, placeOrderPaypal);
orderRouter.post("/verify-paypal", authUser, verifyPaypal);
orderRouter.post("/cancel", authUser, cancelOrder);

// Customer History Routes
orderRouter.post("/userorders", authUser, userOrders);

export default orderRouter;
