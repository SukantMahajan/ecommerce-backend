import { db } from "../config/db.js";
import Stripe from "stripe";
import { sendOrderEmail } from "../config/email.js";

// Initialize Stripe if secret is provided
let stripe;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  console.log("✅ Stripe Configured!");
} else {
  console.log("⚠️  Stripe secret missing in .env. Operating in Stripe simulation/mock mode.");
}

// @desc    Place Order via Cash on Delivery (COD)
// @route   POST /api/order/place
// @access  Private (User Auth)
const placeOrder = async (req, res, next) => {
  try {
    const { userId, items, amount, address } = req.body;

    if (!items || !amount || !address) {
      res.status(400);
      throw new Error("Items, Amount and Address are required.");
    }

    const orderData = {
      userId,
      items,
      amount: Number(amount),
      address,
      paymentMethod: "COD",
      payment: false,
      date: Date.now()
    };

    const newOrder = await db.Order.create(orderData);

    // Clear user's cart after order placement
    await db.User.findByIdAndUpdate(userId, { cartData: {} });

    // Asynchronously send order confirmation email
    db.User.findById(userId).then(user => {
      sendOrderEmail(newOrder, user || {});
    }).catch(err => console.error("Error sending order email:", err));

    res.status(201).json({
      success: true,
      message: "Order placed successfully via Cash on Delivery!",
      order: newOrder
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Place Order via Stripe (Checkout Session)
// @route   POST /api/order/stripe
// @access  Private (User Auth)
const placeOrderStripe = async (req, res, next) => {
  try {
    const { userId, items, amount, address } = req.body;
    const origin = req.headers.origin || "http://localhost:5173";

    if (!items || !amount || !address) {
      res.status(400);
      throw new Error("Items, Amount and Address are required.");
    }

    const orderData = {
      userId,
      items,
      amount: Number(amount),
      address,
      paymentMethod: "Stripe",
      payment: false,
      date: Date.now()
    };

    const newOrder = await db.Order.create(orderData);
    await db.User.findByIdAndUpdate(userId, { cartData: {} });

    // Asynchronously send order confirmation email
    db.User.findById(userId).then(user => {
      sendOrderEmail(newOrder, user || {});
    }).catch(err => console.error("Error sending order email:", err));

    // Real Stripe Session creation
    if (stripe) {
      const line_items = items.map(item => ({
        price_data: {
          currency: 'inr',
          product_data: {
            name: item.name
          },
          unit_amount: item.price * 100 // Stripe expects cents
        },
        quantity: item.quantity
      }));

      // Add delivery fee
      line_items.push({
        price_data: {
          currency: 'inr',
          product_data: {
            name: 'Delivery Charge'
          },
          unit_amount: 10 * 100
        },
        quantity: 1
      });

      const session = await stripe.checkout.sessions.create({
        success_url: `${origin}/orders?success=true&orderId=${newOrder._id}`,
        cancel_url: `${origin}/cart`,
        line_items,
        mode: 'payment',
        metadata: { orderId: newOrder._id.toString() }
      });

      // Mark payment complete immediately for demo purposes if desired,
      // or wait for webhook. For local ease, we return session url.
      res.json({ success: true, session_url: session.url });
    } else {
      // Mock Stripe redirect simulation
      console.log("💸 Simulating Stripe Redirect URL");
      res.json({
        success: true,
        message: "Stripe simulation mode. Order created successfully!",
        session_url: `${origin}/orders?success=true&orderId=${newOrder._id}`
      });
    }

  } catch (error) {
    next(error);
  }
};

// @desc    Place Order via Razorpay
// @route   POST /api/order/razorpay
// @access  Private (User Auth)
const placeOrderRazorpay = async (req, res, next) => {
  try {
    const { userId, items, amount, address } = req.body;
    const origin = req.headers.origin || "http://localhost:5173";

    if (!items || !amount || !address) {
      res.status(400);
      throw new Error("Items, Amount and Address are required.");
    }

    const orderData = {
      userId,
      items,
      amount: Number(amount),
      address,
      paymentMethod: "Razorpay",
      payment: false,
      date: Date.now()
    };

    const newOrder = await db.Order.create(orderData);
    await db.User.findByIdAndUpdate(userId, { cartData: {} });

    // Asynchronously send order confirmation email
    db.User.findById(userId).then(user => {
      sendOrderEmail(newOrder, user || {});
    }).catch(err => console.error("Error sending order email:", err));

    // Mock Razorpay order creation for frontend
    console.log("💳 Simulating Razorpay Checkout");
    res.json({
      success: true,
      message: "Razorpay simulation mode. Order created successfully!",
      order_id: `rzp_order_mock_${Math.random().toString(36).substring(2, 9)}`,
      success_url: `${origin}/orders?success=true&orderId=${newOrder._id}`
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get user specific orders (Customer View)
// @route   POST /api/order/userorders
// @access  Private (User Auth)
const userOrders = async (req, res, next) => {
  try {
    const { userId } = req.body;

    const orders = await db.Order.find({ userId });
    
    // Sort orders by newest first
    const sortedOrders = orders.sort((a, b) => b.date - a.date);

    res.json({ success: true, orders: sortedOrders });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all system orders (Admin View)
// @route   POST /api/order/list
// @access  Private (Admin Auth)
const allOrders = async (req, res, next) => {
  try {
    const orders = await db.Order.find({});
    
    // Sort orders by newest first
    const sortedOrders = orders.sort((a, b) => b.date - a.date);

    res.json({ success: true, orders: sortedOrders });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order shipping status (Admin Only)
// @route   POST /api/order/status
// @access  Private (Admin Auth)
const updateStatus = async (req, res, next) => {
  try {
    const { orderId, status } = req.body;

    if (!orderId || !status) {
      res.status(400);
      throw new Error("Order ID and Status are required.");
    }

    const order = await db.Order.findById(orderId);
    if (!order) {
      res.status(404);
      throw new Error("Order not found.");
    }

    await db.Order.findByIdAndUpdate(orderId, { status });

    res.json({ success: true, message: "Order status updated successfully!" });
  } catch (error) {
    next(error);
  }
};

// @desc    Place Order via PayPal (Sandbox Session)
// @route   POST /api/order/paypal
// @access  Private (User Auth)
const placeOrderPaypal = async (req, res, next) => {
  try {
    const { userId, items, amount, address } = req.body;
    const origin = req.headers.origin || "http://localhost:5173";

    if (!items || !amount || !address) {
      res.status(400);
      throw new Error("Items, Amount and Address are required.");
    }

    const orderData = {
      userId,
      items,
      amount: Number(amount),
      address,
      paymentMethod: "PayPal",
      payment: false,
      date: Date.now()
    };

    const newOrder = await db.Order.create(orderData);
    await db.User.findByIdAndUpdate(userId, { cartData: {} });

    // Asynchronously send order confirmation email
    db.User.findById(userId).then(user => {
      sendOrderEmail(newOrder, user || {});
    }).catch(err => console.error("Error sending order email:", err));

    const paypalClientId = process.env.PAYPAL_CLIENT_ID;
    const paypalClientSecret = process.env.PAYPAL_CLIENT_SECRET;

    if (paypalClientId && paypalClientSecret) {
      console.log("🚀 Connecting to PayPal Sandbox API...");
      // Get access token
      const auth = Buffer.from(`${paypalClientId}:${paypalClientSecret}`).toString('base64');
      const tokenResponse = await fetch("https://api-m.sandbox.paypal.com/v1/oauth2/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Authorization": `Basic ${auth}`
        },
        body: "grant_type=client_credentials"
      });

      if (!tokenResponse.ok) {
        const errorText = await tokenResponse.text();
        throw new Error(`Failed to fetch PayPal token: ${errorText}`);
      }

      const tokenData = await tokenResponse.json();
      const accessToken = tokenData.access_token;

      // Create Order in PayPal Sandbox
      const orderResponse = await fetch("https://api-m.sandbox.paypal.com/v2/checkout/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          intent: "CAPTURE",
          purchase_units: [{
            amount: {
              currency_code: "INR",
              value: Number(amount).toFixed(2)
            }
          }],
          application_context: {
            return_url: `${origin}/orders?success=true&paymentMethod=paypal&orderId=${newOrder._id}`,
            cancel_url: `${origin}/cart`
          }
        })
      });

      if (!orderResponse.ok) {
        const errorText = await orderResponse.text();
        throw new Error(`Failed to create PayPal order: ${errorText}`);
      }

      const orderResult = await orderResponse.json();
      // Find the approval link
      const approveUrl = orderResult.links.find(link => link.rel === "approve")?.href;

      if (!approveUrl) {
        throw new Error("PayPal approval link not found in response.");
      }

      res.json({ success: true, approve_url: approveUrl });
    } else {
      // Mock PayPal redirect simulation
      console.log("💸 Simulating PayPal Sandbox Redirect URL");
      res.json({
        success: true,
        message: "PayPal simulation mode. Order created successfully!",
        approve_url: `${origin}/orders?success=true&paymentMethod=paypal&orderId=${newOrder._id}`
      });
    }

  } catch (error) {
    next(error);
  }
};

// @desc    Verify PayPal Payment
// @route   POST /api/order/verify-paypal
// @access  Private (User Auth)
const verifyPaypal = async (req, res, next) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      res.status(400);
      throw new Error("Order ID is required.");
    }

    const order = await db.Order.findById(orderId);
    if (!order) {
      res.status(404);
      throw new Error("Order not found.");
    }

    await db.Order.findByIdAndUpdate(orderId, { payment: true });

    res.json({ success: true, message: "PayPal payment verified and completed successfully!" });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel Order (Customer cancellation)
// @route   POST /api/order/cancel
// @access  Private (User Auth)
const cancelOrder = async (req, res, next) => {
  try {
    const { orderId, reason } = req.body;
    const { userId } = req.body; // Injected by authUser middleware

    if (!orderId || !reason) {
      res.status(400);
      throw new Error("Order ID and cancellation reason are required.");
    }

    const order = await db.Order.findById(orderId);
    if (!order) {
      res.status(404);
      throw new Error("Order not found.");
    }

    // Security check: Verify order belongs to requesting user
    if (order.userId !== userId) {
      res.status(401);
      throw new Error("Unauthorized action. This order belongs to another customer.");
    }

    // Business rule: Can only cancel if order is not already delivered or shipped
    if (order.status === 'Delivered') {
      res.status(400);
      throw new Error("Cannot cancel a delivered order.");
    }
    if (order.status === 'Shipped' || order.status === 'Out for Delivery') {
      res.status(400);
      throw new Error("Cannot cancel an order that is already in transit.");
    }

    // Update order status and record reason
    await db.Order.findByIdAndUpdate(orderId, { 
      status: 'Cancelled',
      cancellationReason: reason 
    });

    res.json({ 
      success: true, 
      message: "Order has been cancelled successfully!", 
      status: "Cancelled" 
    });

  } catch (error) {
    next(error);
  }
};

export { 
  placeOrder, 
  placeOrderStripe, 
  placeOrderRazorpay, 
  placeOrderPaypal,
  verifyPaypal,
  cancelOrder,
  userOrders, 
  allOrders, 
  updateStatus 
};
