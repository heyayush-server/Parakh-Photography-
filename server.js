const express = require('express');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET = 'parakh_secret_key_2026'; // Ensure this matches in real environment natively

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (frontend)
app.use(express.static(path.join(__dirname)));

// ===== AUTH API =====
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if ((username === 'admin' || username === 'parakh') && (password === 'parakh2025' || password === 'admin')) {
    const token = jwt.sign({ user: username }, SECRET, { expiresIn: '12h' });
    res.json({ token });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Middleware for auth
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token == null) return res.sendStatus(401);

  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// ===== DATA API =====
// Inquiries
app.post('/api/inquiries', (req, res) => {
  const { name, phone, email, service, message } = req.body;
  const stmt = db.prepare('INSERT INTO inquiries (name, phone, email, service, message, source) VALUES (?, ?, ?, ?, ?, ?)');
  stmt.run(name, phone, email, service, message, 'Form', function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID, success: true });
  });
  stmt.finalize();
});

app.get('/api/inquiries', authenticateToken, (req, res) => {
  db.all('SELECT * FROM inquiries ORDER BY created_at DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.delete('/api/inquiries/:id', authenticateToken, (req, res) => {
  db.run('DELETE FROM inquiries WHERE id = ?', req.params.id, function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Portfolio
app.get('/api/portfolio', (req, res) => {
  db.all('SELECT * FROM portfolio', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/portfolio', authenticateToken, (req, res) => {
  const { title, category, imgUrl, style } = req.body;
  db.run('INSERT INTO portfolio (title, category, imgUrl, style) VALUES (?, ?, ?, ?)', [title, category, imgUrl, style || 's1'], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, success: true });
  });
});

app.delete('/api/portfolio/:id', authenticateToken, (req, res) => {
  db.run('DELETE FROM portfolio WHERE id = ?', req.params.id, function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Pricing
app.get('/api/pricing', (req, res) => {
  db.all('SELECT * FROM pricing', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.put('/api/pricing', authenticateToken, (req, res) => {
  const { pricingData } = req.body; // array of { service, price, hidden }
  const stmt = db.prepare('UPDATE pricing SET price = ?, hidden = ? WHERE service = ?');
  pricingData.forEach(p => {
    stmt.run(p.price, p.hidden ? 1 : 0, p.service);
  });
  stmt.finalize();
  res.json({ success: true });
});

// Settings (Academy Seats etc)
app.get('/api/settings', (req, res) => {
  db.all('SELECT * FROM settings', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const settings = {};
    rows.forEach(r => settings[r.key] = r.value);
    res.json(settings);
  });
});

app.put('/api/settings', authenticateToken, (req, res) => {
  const { key, value } = req.body;
  db.run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, value], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
