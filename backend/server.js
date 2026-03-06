// ============================================================
// UNIQUE CAR ACCESSORIES — Backend Server
// Node.js + Express + MongoDB + Nodemailer
// ============================================================

require('dotenv').config();
const express    = require('express');
const mongoose   = require('mongoose');
const cors       = require('cors');
const rateLimit  = require('express-rate-limit');
const path       = require('path');

const enquiryRoutes = require('./routes/enquiries');
const reviewRoutes  = require('./routes/reviews');

const app  = express();
const PORT = process.env.PORT || 5000;

// ===== MIDDLEWARE =====
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'http://127.0.0.1:5500',
    'http://localhost:5500',
  ],
  methods: ['GET', 'POST', 'PATCH'],
  credentials: true,
}));

// Rate limiter — max 20 requests per 15 min per IP on API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many requests, please try again later.' }, // Unique Car Accessories
});
app.use('/api/', apiLimiter);

// ===== ROUTES =====
app.use('/api/enquiry',  enquiryRoutes);
app.use('/api/reviews',  reviewRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Unique Car Accessories API is running', timestamp: new Date().toISOString() });
});

// ===== SERVE FRONTEND (optional — for production) =====
// Uncomment if you want to serve the static frontend from this server
// app.use(express.static(path.join(__dirname, '../')));
// app.get('*', (req, res) => {
//   res.sendFile(path.join(__dirname, '../index.html'));
// });

// ===== MONGODB CONNECTION =====
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/carplaza');
    console.log('MongoDB connected successfully');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    console.log('Running without database — enquiries will not be saved');
  }
};

// ===== START SERVER =====
app.listen(PORT, async () => {
  await connectDB();
  console.log(`Unique Car Accessories backend running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
