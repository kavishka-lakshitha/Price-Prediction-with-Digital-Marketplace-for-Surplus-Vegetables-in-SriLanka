require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/listings', require('./routes/listingRoutes'));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check
app.get('/health', (_, res) => res.json({ status: 'ok', service: 'buyer-service' }));

const PORT = process.env.BUYER_PORT || 5003;

// 0.0.0.0 — හැම IP එකකටම listen කරනවා ✅
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🛒 Buyer Service running on port ${PORT}`);
  console.log(`🌐 http://localhost:${PORT}`);
  console.log(`🌐 http://0.0.0.0:${PORT}`);
});