const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const routes = require('./routes');

dotenv.config();

const app = express();

const corsOptions = {
  origin: (origin, callback) => {
    // Si no hay origen (ej. curl, postman) o está en la lista de permitidos explícitamente
    if (!origin) return callback(null, true);
    
    // Lista de orígenes explícitos en .env
    const allowedOrigins = process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : [];
    
    if (allowedOrigins.includes(origin) || origin.startsWith('http://localhost:5173') || origin.endsWith('.devtunnels.ms')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());

// API Routes
app.use('/api', routes);

const path = require('path');

// Static files (Uploads)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = app;
