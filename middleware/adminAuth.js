import jwt from "jsonwebtoken";

const adminAuth = async (req, res, next) => {
  try {
    const { token } = req.headers;

    if (!token) {
      return res.status(401).json({ success: false, message: "Not Authorized. Login Again." });
    }

    const token_decode = jwt.verify(token, process.env.JWT_SECRET || "super_secret_jwt_key_12345");
    
    // Check if the decrypted payload is the admin
    const adminEmail = process.env.ADMIN_EMAIL || "admin@forever.com";
    
    if (token_decode.email !== adminEmail || !token_decode.isAdmin) {
      return res.status(403).json({ success: false, message: "Forbidden. Admin access required." });
    }
    
    next();
  } catch (error) {
    console.error("Admin Auth Middleware Error:", error.message);
    res.status(401).json({ success: false, message: "Invalid or expired Admin token." });
  }
};

export default adminAuth;
