import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_FILE = path.join(__dirname, 'db.json');

// Initialize DB if not exists
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({
    rooms: [
      { id: '1', number: '101', type: 'Single', price: 1500, status: 'Available', isAC: false },
      { id: '2', number: '102', type: 'Double', price: 2500, status: 'Available', isAC: true },
      { id: '3', number: '201', type: 'Suite', price: 5000, status: 'Available', isAC: true }
    ],
    bookings: [],
    guests: [],
    transactions: [],
    maintenance: [],
    settings: {
      hotelName: 'স্মার্ট হোটেল',
      address: 'ঢাকা, বাংলাদেশ',
      phone: '০১৭XXXXXXXX'
    }
  }, null, 2));
}

function readDB() {
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

function writeDB(data: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.get('/api/:collection', (req, res) => {
    const { collection } = req.params;
    const db = readDB();
    res.json(db[collection] || []);
  });

  app.post('/api/:collection', (req, res) => {
    const { collection } = req.params;
    const db = readDB();
    const newItem = { ...req.body, id: Math.random().toString(36).substr(2, 9) };
    if (!db[collection]) db[collection] = [];
    db[collection].push(newItem);
    writeDB(db);
    res.json(newItem);
  });

  app.put('/api/:collection/:id', (req, res) => {
    const { collection, id } = req.params;
    const db = readDB();
    const index = db[collection]?.findIndex((item: any) => item.id === id);
    if (index !== -1) {
      db[collection][index] = { ...db[collection][index], ...req.body };
      writeDB(db);
      res.json(db[collection][index]);
    } else {
      res.status(404).json({ error: 'Not found' });
    }
  });

  app.delete('/api/:collection/:id', (req, res) => {
    const { collection, id } = req.params;
    const db = readDB();
    db[collection] = db[collection]?.filter((item: any) => item.id !== id);
    writeDB(db);
    res.json({ success: true });
  });

  // Special route for settings
  app.get('/api/settings', (req, res) => {
    const db = readDB();
    res.json(db.settings);
  });

  app.put('/api/settings', (req, res) => {
    const db = readDB();
    db.settings = { ...db.settings, ...req.body };
    writeDB(db);
    res.json(db.settings);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
