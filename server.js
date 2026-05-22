import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB, db } from "./config/db.js";
import { connectCloudinary } from "./config/cloudinary.js";
import userRouter from "./routes/userRoute.js";
import productRouter from "./routes/productRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";
import errorHandler from "./middleware/errorHandler.js";
import path from "path";

dotenv.config();

// App Config
const app = express();
const port = process.env.PORT || 4000;

// Initialize connections
connectDB();
connectCloudinary();

// Middlewares
app.use(express.json());
app.use(cors());

// Serve Static Uploads
app.use("/uploads", express.static(path.resolve("public/uploads")));

// API Router Mounts
app.use("/api/user", userRouter);
app.use("/api/product", productRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: Date.now(),
    dbMode: db.dbMode,
    uptime: process.uptime()
  });
});

// Stunning API Landing Page Documentation
app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Forever Store - Premium REST API</title>
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
      <style>
        :root {
          --bg-color: #080710;
          --card-bg: rgba(255, 255, 255, 0.05);
          --border-color: rgba(255, 255, 255, 0.1);
          --accent-purple: #8a2be2;
          --accent-blue: #00d2ff;
          --accent-green: #39ff14;
          --text-primary: #ffffff;
          --text-secondary: #a0aec0;
          --shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
        }

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          font-family: 'Outfit', sans-serif;
        }

        body {
          background-color: var(--bg-color);
          background-image: 
            radial-gradient(circle at 10% 20%, rgba(138, 43, 226, 0.15) 0%, transparent 40%),
            radial-gradient(circle at 90% 80%, rgba(0, 210, 255, 0.12) 0%, transparent 40%);
          color: var(--text-primary);
          min-height: 100vh;
          overflow-x: hidden;
          padding: 2rem 1rem;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
        }

        /* Glassmorphic Header */
        header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem 2.5rem;
          background: var(--card-bg);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid var(--border-color);
          border-radius: 20px;
          margin-bottom: 2rem;
          box-shadow: var(--shadow);
          animation: slideDown 0.8s ease;
        }

        .logo-section h1 {
          font-size: 1.8rem;
          font-weight: 800;
          background: linear-gradient(45deg, #ff007f, var(--accent-purple), var(--accent-blue));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          letter-spacing: 1px;
        }

        .logo-section p {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-top: 2px;
          font-weight: 300;
        }

        .status-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(57, 255, 20, 0.08);
          border: 1px solid rgba(57, 255, 20, 0.3);
          padding: 8px 16px;
          border-radius: 30px;
          font-size: 0.9rem;
          font-weight: 500;
          color: var(--accent-green);
          box-shadow: 0 0 15px rgba(57, 255, 20, 0.1);
        }

        .status-dot {
          width: 8px;
          height: 8px;
          background-color: var(--accent-green);
          border-radius: 50%;
          box-shadow: 0 0 10px var(--accent-green);
          animation: pulse 1.8s infinite;
        }

        /* Hero Banner Info */
        .hero {
          text-align: center;
          padding: 3rem 1rem;
          animation: fadeIn 1s ease;
        }

        .hero h2 {
          font-size: 2.8rem;
          font-weight: 800;
          margin-bottom: 1rem;
          letter-spacing: -0.5px;
          line-height: 1.2;
        }

        .hero h2 span {
          background: linear-gradient(135deg, var(--accent-blue), var(--accent-purple));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .hero p {
          max-width: 600px;
          margin: 0 auto 1.5rem auto;
          color: var(--text-secondary);
          font-size: 1.1rem;
          font-weight: 300;
          line-height: 1.6;
        }

        /* Server Metrics Cards */
        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
          margin-bottom: 3rem;
          animation: fadeInUp 0.8s ease;
        }

        .metric-card {
          background: var(--card-bg);
          backdrop-filter: blur(8px);
          border: 1px solid var(--border-color);
          border-radius: 18px;
          padding: 1.5rem;
          text-align: center;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: var(--shadow);
        }

        .metric-card:hover {
          transform: translateY(-8px);
          border-color: rgba(255, 255, 255, 0.2);
          box-shadow: 0 15px 30px rgba(0, 0, 0, 0.5);
        }

        .metric-card h3 {
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          color: var(--text-secondary);
          margin-bottom: 0.5rem;
        }

        .metric-card .value {
          font-size: 1.6rem;
          font-weight: 700;
          background: linear-gradient(135deg, #ffffff, #a0aec0);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .metric-card .value.highlight {
          background: linear-gradient(135deg, var(--accent-blue), #00ffcc);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        /* API Interactive Console */
        .console-section {
          background: var(--card-bg);
          backdrop-filter: blur(12px);
          border: 1px solid var(--border-color);
          border-radius: 20px;
          padding: 2rem;
          margin-bottom: 3rem;
          box-shadow: var(--shadow);
          animation: fadeInUp 1s ease;
        }

        .console-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          padding-bottom: 1rem;
        }

        .console-header h3 {
          font-size: 1.3rem;
          font-weight: 600;
        }

        .btn-test {
          background: linear-gradient(135deg, var(--accent-purple), #7b1fa2);
          border: none;
          color: white;
          padding: 10px 20px;
          border-radius: 30px;
          font-weight: 600;
          font-size: 0.95rem;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(138, 43, 226, 0.3);
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .btn-test:hover {
          transform: scale(1.05);
          box-shadow: 0 6px 20px rgba(138, 43, 226, 0.5);
        }

        .btn-test:active {
          transform: scale(0.98);
        }

        .console-box {
          background: rgba(0, 0, 0, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 1.5rem;
          font-family: 'Courier New', Courier, monospace;
          min-height: 120px;
          max-height: 250px;
          overflow-y: auto;
          color: #39ff14;
          font-size: 0.9rem;
          line-height: 1.5;
        }

        /* Collapsible Endpoint Docs */
        .docs-section {
          background: var(--card-bg);
          backdrop-filter: blur(12px);
          border: 1px solid var(--border-color);
          border-radius: 20px;
          padding: 2.5rem;
          box-shadow: var(--shadow);
          margin-bottom: 2rem;
          animation: fadeInUp 1.2s ease;
        }

        .docs-section h3 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 1.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          padding-bottom: 0.8rem;
        }

        .routes-group {
          margin-bottom: 2rem;
        }

        .group-title {
          font-size: 1.1rem;
          font-weight: 600;
          color: var(--accent-blue);
          margin-bottom: 1rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .route-item {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: 12px;
          padding: 1rem 1.5rem;
          margin-bottom: 0.8rem;
          transition: all 0.25s ease;
        }

        .route-item:hover {
          background: rgba(255, 255, 255, 0.04);
          border-color: rgba(255, 255, 255, 0.08);
        }

        .route-summary {
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          user-select: none;
        }

        .route-main {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .badge-method {
          font-size: 0.75rem;
          font-weight: 800;
          padding: 4px 8px;
          border-radius: 6px;
          text-transform: uppercase;
          min-width: 60px;
          text-align: center;
        }

        .badge-method.get {
          background: rgba(0, 210, 255, 0.15);
          color: var(--accent-blue);
          border: 1px solid rgba(0, 210, 255, 0.3);
        }

        .badge-method.post {
          background: rgba(138, 43, 226, 0.15);
          color: #bf55ec;
          border: 1px solid rgba(138, 43, 226, 0.3);
        }

        .route-path {
          font-family: 'Courier New', Courier, monospace;
          font-weight: 600;
          font-size: 0.95rem;
        }

        .route-desc {
          color: var(--text-secondary);
          font-size: 0.9rem;
          font-weight: 300;
        }

        .route-details {
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          font-size: 0.85rem;
          color: var(--text-secondary);
          display: none;
        }

        .route-item.active .route-details {
          display: block;
        }

        .arrow-icon {
          font-size: 0.8rem;
          transition: transform 0.3s ease;
        }

        .route-item.active .arrow-icon {
          transform: rotate(90deg);
        }

        footer {
          text-align: center;
          padding: 2rem 0;
          color: var(--text-secondary);
          font-size: 0.85rem;
          font-weight: 300;
        }

        /* Animations */
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideDown {
          from { transform: translateY(-40px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes fadeInUp {
          from { transform: translateY(40px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(57, 255, 20, 0.4); }
          70% { box-shadow: 0 0 0 10px rgba(57, 255, 20, 0); }
          100% { box-shadow: 0 0 0 0 rgba(57, 255, 20, 0); }
        }

        @media (max-width: 768px) {
          header { flex-direction: column; gap: 15px; text-align: center; padding: 1.5rem; }
          .hero h2 { font-size: 2rem; }
          .docs-section { padding: 1.5rem; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Glass Header -->
        <header>
          <div class="logo-section">
            <h1>FOREVER STORE</h1>
            <p>Production-Grade Rest API Ecosystem</p>
          </div>
          <div class="status-badge">
            <div class="status-dot"></div>
            <span>API Engine Online</span>
          </div>
        </header>

        <!-- Hero Section -->
        <div class="hero">
          <h2>Premium E-Commerce <span>Backend Engine</span></h2>
          <p>
            An ultra-responsive RESTful web API framework driving cart synchronization, token security, multi-method checkouts, and fully modular system management.
          </p>
        </div>

        <!-- Metrics Grid -->
        <div class="metrics-grid">
          <div class="metric-card">
            <h3>Server Gateway</h3>
            <div class="value highlight">HTTP :// Port ${port}</div>
          </div>
          <div class="metric-card">
            <h3>Active Database Engine</h3>
            <div class="value highlight" id="db-mode-val">${db.dbMode === 'mongodb' ? 'MongoDB Atlas' : 'JSON File Database'}</div>
          </div>
          <div class="metric-card">
            <h3>API Latency Status</h3>
            <div class="value highlight">Operational (100%)</div>
          </div>
        </div>

        <!-- Console Section -->
        <div class="console-section">
          <div class="console-header">
            <h3>Interactive Connection Console</h3>
            <button class="btn-test" onclick="runDiagnostics()">
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                <path fill-rule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z"/>
                <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z"/>
              </svg>
              Run Diagnostic Check
            </button>
          </div>
          <div class="console-box" id="terminal">
            $ Ready to query. Click the button to request real-time server health and API latency metrics...
          </div>
        </div>

        <!-- Collapsible Endpoint Documentation -->
        <div class="docs-section">
          <h3>Ecosystem API Specifications</h3>

          <!-- Authentication Group -->
          <div class="routes-group">
            <div class="group-title">Authentication Services (/api/user)</div>
            
            <div class="route-item" onclick="toggleRoute(this)">
              <div class="route-summary">
                <div class="route-main">
                  <span class="badge-method post">POST</span>
                  <span class="route-path">/register</span>
                </div>
                <div class="route-desc">Create customer account & fetch auth JWT</div>
                <span class="arrow-icon">▶</span>
              </div>
              <div class="route-details">
                <strong>Payload format (JSON):</strong>
                <pre style="background:#1a1a2e; padding:10px; border-radius:6px; margin:8px 0; color:#eee;">{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "securepassword123"
}</pre>
                <strong>Success Response (201):</strong>
                <pre style="background:#1a1a2e; padding:10px; border-radius:6px; margin:8px 0; color:#eee;">{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsIn...",
  "user": { "_id": "...", "name": "Jane Doe", "email": "..." }
}</pre>
              </div>
            </div>

            <div class="route-item" onclick="toggleRoute(this)">
              <div class="route-summary">
                <div class="route-main">
                  <span class="badge-method post">POST</span>
                  <span class="route-path">/login</span>
                </div>
                <div class="route-desc">Verify credentials & return JWT</div>
                <span class="arrow-icon">▶</span>
              </div>
              <div class="route-details">
                <strong>Payload format (JSON):</strong>
                <pre style="background:#1a1a2e; padding:10px; border-radius:6px; margin:8px 0; color:#eee;">{
  "email": "jane@example.com",
  "password": "securepassword123"
}</pre>
              </div>
            </div>
          </div>

          <!-- Products Group -->
          <div class="routes-group">
            <div class="group-title">Product Catalog Services (/api/product)</div>

            <div class="route-item" onclick="toggleRoute(this)">
              <div class="route-summary">
                <div class="route-main">
                  <span class="badge-method get">GET</span>
                  <span class="route-path">/list</span>
                </div>
                <div class="route-desc">Fetch complete product catalog</div>
                <span class="arrow-icon">▶</span>
              </div>
              <div class="route-details">
                <strong>Query parameters:</strong> None<br>
                <strong>Response format (200):</strong> Returns JSON array of product objects containing IDs, sizes, price, seller-status, category etc.
              </div>
            </div>

            <div class="route-item" onclick="toggleRoute(this)">
              <div class="route-summary">
                <div class="route-main">
                  <span class="badge-method post">POST</span>
                  <span class="route-path">/single</span>
                </div>
                <div class="route-desc">Fetch specific product details</div>
                <span class="arrow-icon">▶</span>
              </div>
              <div class="route-details">
                <strong>Payload format (JSON):</strong>
                <pre style="background:#1a1a2e; padding:10px; border-radius:6px; margin:8px 0; color:#eee;">{
  "productId": "aaaaa"
}</pre>
              </div>
            </div>
          </div>

          <!-- Shopping Cart Group -->
          <div class="routes-group">
            <div class="group-title">Shopping Cart Sync Services (/api/cart)</div>

            <div class="route-item" onclick="toggleRoute(this)">
              <div class="route-summary">
                <div class="route-main">
                  <span class="badge-method post">POST</span>
                  <span class="route-path">/get</span>
                </div>
                <div class="route-desc">Fetch current user synchronized cart</div>
                <span class="arrow-icon">▶</span>
              </div>
              <div class="route-details">
                <strong>Headers:</strong> { "token": "JWT_TOKEN_HERE" }<br>
                <strong>Response:</strong> Cart data object structured as <code style="color:var(--accent-blue);">{ itemId: { size: quantity } }</code>
              </div>
            </div>
          </div>

        </div>

        <footer>
          <p>© 2026 Forever Store Backend Engine. Pair Programmed with Antigravity.</p>
        </footer>
      </div>

      <script>
        function toggleRoute(element) {
          element.classList.toggle('active');
        }

        async function runDiagnostics() {
          const terminal = document.getElementById('terminal');
          terminal.innerHTML = "$ Contacting diagnostic health gateway at /api/health...\\n";
          
          try {
            const start = performance.now();
            const res = await fetch('/api/health');
            const data = await res.json();
            const end = performance.now();
            const latency = Math.round(end - start);

            terminal.innerHTML += "$ HTTP Status Code: " + res.status + " " + res.statusText + "\\n";
            terminal.innerHTML += "$ Server Engine Uptime: " + Math.round(data.uptime) + " seconds\\n";
            terminal.innerHTML += "$ Gateway Round-trip Latency: " + latency + "ms\\n";
            terminal.innerHTML += "$ Database Driver Mode: " + data.dbMode.toUpperCase() + "\\n";
            terminal.innerHTML += "$ Systems diagnostics: OK. API operating at peak efficiency.\\n\\n";
            terminal.innerHTML += JSON.stringify(data, null, 2);
            
            document.getElementById('db-mode-val').innerText = data.dbMode === 'mongodb' ? 'MongoDB Atlas' : 'JSON File Database';
          } catch (err) {
            terminal.innerHTML += "❌ Connection Failed: " + err.message + "\\n";
          }
        }
      </script>
    </body>
    </html>
  `);
});

// Global Error Handler Middleware
app.use(errorHandler);

// Launch Express Server
const server = app.listen(port, () => {
  console.log(`🚀 Premium E-Commerce Backend Server running on http://localhost:${port}`);
});

// Handle port already in use gracefully
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${port} is already in use. Please close the other process and try again.`);
    process.exit(1);
  } else {
    throw err;
  }
});
