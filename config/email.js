import nodemailer from "nodemailer";

// Helper to create transport based on environment variables or dynamic Ethereal test account fallback
const getMailTransport = async () => {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    console.log("📨 Mailer configured with Custom SMTP:", host);
    return nodemailer.createTransport({
      host,
      port: Number(port),
      secure: Number(port) === 465, // true for 465, false for other ports
      auth: { user, pass }
    });
  } else {
    console.log("📨 SMTP config missing in .env. Initializing a dynamic Ethereal Test Account...");
    try {
      const testAccount = await nodemailer.createTestAccount();
      console.log("✅ Dynamic Ethereal Account Generated!");
      return nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
    } catch (error) {
      console.error("❌ Failed to create dynamic mail transport:", error);
      return null;
    }
  }
};

// Send order placement email
export const sendOrderEmail = async (order, user = {}) => {
  try {
    const transporter = await getMailTransport();
    if (!transporter) {
      console.log("⚠️ Mailer: Transport unavailable. Skipping email.");
      return;
    }

    const recipient = user.email || order.address?.email;
    if (!recipient) {
      console.log("⚠️ Mailer: No recipient email address found. Skipping.");
      return;
    }

    const formattedDate = new Date(order.date || Date.now()).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    const isPaid = order.payment ? "Paid" : "Pending";
    const itemsHtml = order.items.map(item => `
      <tr style="border-bottom: 1px solid #E5E7EB;">
        <td style="padding: 12px 0; font-size: 14px; color: #374151;">
          <div style="font-weight: 600;">${item.name}</div>
          <div style="font-size: 11px; color: #6B7280; margin-top: 2px;">Size: ${item.size} | Qty: ${item.quantity}</div>
        </td>
        <td style="padding: 12px 0; text-align: right; font-size: 14px; font-weight: 600; color: #111827;">
          ₹${item.price * item.quantity}
        </td>
      </tr>
    `).join("");

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Order Confirmed</title>
        <style>
          body { font-family: 'Inter', Helvetica, Arial, sans-serif; background-color: #F3F4F6; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
          .container { max-width: 600px; margin: 40px auto; background-color: #FFFFFF; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05), 0 10px 15px rgba(0,0,0,0.03); border: 1px solid #E5E7EB; }
          .header { background: linear-gradient(135deg, #4F46E5 0%, #6366F1 100%); padding: 32px; text-align: center; color: #FFFFFF; }
          .header h1 { margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.025em; }
          .content { padding: 32px; }
          .greeting { font-size: 18px; font-weight: 700; color: #111827; margin-bottom: 8px; }
          .message { font-size: 14px; color: #4B5563; line-height: 1.6; margin-bottom: 24px; }
          .card { background-color: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 12px; padding: 20px; margin-bottom: 24px; }
          .card-title { font-size: 12px; font-weight: 700; text-transform: uppercase; color: #9CA3AF; letter-spacing: 0.05em; margin-bottom: 12px; }
          .card-row { display: flex; justify-content: space-between; font-size: 13px; color: #4B5563; margin-bottom: 8px; }
          .card-row-value { font-weight: 600; color: #111827; }
          .invoice-table { width: 100%; border-collapse: collapse; margin-top: 16px; }
          .invoice-total { border-top: 2px solid #E5E7EB; padding-top: 16px; margin-top: 16px; display: flex; justify-content: space-between; font-size: 16px; font-weight: 800; color: #111827; }
          .btn-container { text-align: center; margin-top: 32px; margin-bottom: 16px; }
          .btn { background-color: #4F46E5; color: #FFFFFF !important; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-size: 14px; font-weight: 600; display: inline-block; box-shadow: 0 4px 6px rgba(79, 70, 229, 0.15); transition: background-color 0.2s; }
          .footer { background-color: #F9FAFB; padding: 24px; text-align: center; font-size: 12px; color: #9CA3AF; border-top: 1px solid #E5E7EB; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>ORDER CONFIRMED</h1>
          </div>
          <div class="content">
            <div class="greeting">Hi ${order.address?.firstName || 'Valued Customer'},</div>
            <div class="message">
              Thank you for shopping with us! We are thrilled to let you know that your order has been received and is currently being prepared for shipment. You can track your real-time shipping status and delivery route anytime on our live interactive map.
            </div>

            <!-- Order Summary Card -->
            <div class="card">
              <div class="card-title">Order Details</div>
              <div class="card-row">
                <span>Order ID:</span>
                <span class="card-row-value">#${order._id}</span>
              </div>
              <div class="card-row">
                <span>Order Date:</span>
                <span class="card-row-value">${formattedDate}</span>
              </div>
              <div class="card-row">
                <span>Payment Method:</span>
                <span class="card-row-value">${order.paymentMethod} (${isPaid})</span>
              </div>
              <div class="card-row">
                <span>Delivery Address:</span>
                <span class="card-row-value" style="text-align: right; max-width: 250px;">
                  ${order.address?.street}, ${order.address?.city}, ${order.address?.state} - ${order.address?.zipcode}
                </span>
              </div>
            </div>

            <!-- Items table -->
            <div>
              <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: #9CA3AF; letter-spacing: 0.05em; margin-bottom: 12px;">Items Ordered</div>
              <table class="invoice-table">
                <tbody>
                  ${itemsHtml}
                </tbody>
              </table>
              <div class="invoice-total">
                <span>Total Amount:</span>
                <span>₹${order.amount}</span>
              </div>
            </div>

            <!-- Call to Action -->
            <div class="btn-container">
              <a href="http://localhost:5173/orders" class="btn" target="_blank" style="color: #ffffff;">Track on Live Map</a>
            </div>
          </div>
          <div class="footer">
            &copy; 2026 E-commerce Inc. All rights reserved.<br>
            Mumbai Warehouse Hub, Maharashtra, India.
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: process.env.SMTP_FROM || '"E-Commerce Store" <noreply@ecommerce.com>',
      to: recipient,
      subject: `🎉 Order Confirmed! ID: #${order._id.toString().slice(-8).toUpperCase()}`,
      html: emailHtml
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("✉️ Email successfully dispatched to:", recipient);
    
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log("🔗 Ethereal Local Mailer Preview URL:", previewUrl);
    }
    return { success: true, previewUrl };
  } catch (error) {
    console.error("❌ Mailer Error: Failed to dispatch confirmation email:", error);
    return { success: false, error };
  }
};
