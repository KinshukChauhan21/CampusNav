import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, getDBStatus } from './config/db.js';
import apiRoutes from './routes/api.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '../../client/dist');
const serveBuiltClient =
  (process.env.NODE_ENV === 'production' ||
    process.env.RENDER === 'true' ||
    process.env.SERVE_CLIENT === 'true') &&
  fs.existsSync(clientDistPath);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json());

// Request logging in development
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// API Routes
app.use('/api', apiRoutes);

// Serve built React frontend in production (single-service deployment such as Render)
if (serveBuiltClient) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
} else {
  // Root Welcome Route (Development API mode)
  app.get('/', (req, res) => {
    res.json({
      title: 'CampusNav: QR-Based Interactive Campus Navigation Application',
      college: 'Galgotias College of Engineering and Technology (GCET)',
      campus: 'Knowledge Park-II, Greater Noida',
      endpoints: {
        status: '/api/status',
        locations: '/api/locations',
        walkways: '/api/walkways',
        route: '/api/route?from=gate&to=D-BLOCK',
      },
      databaseStatus: getDBStatus(),
    });
  });
}

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  res.status(500).json({ success: false, error: err.message || 'Internal Server Error' });
});

// Start Server & Connect Database
async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`\n========================================================`);
    console.log(` CampusNav Server running on http://localhost:${PORT}`);
    console.log(` College: Galgotias College of Engineering & Technology`);
    console.log(` Database: ${getDBStatus().mode}`);
    console.log(`========================================================\n`);
  });
}

startServer();
