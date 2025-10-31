const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 0; // Use 0 to let system assign available port
const JWT_SECRET = 'simple-secret-key';

app.use(express.json());
app.use(express.static('public'));

// Mock users
const users = [
  { id: 1, username: 'admin', password: 'password', role: 'admin' },
  { id: 2, username: 'user', password: 'password', role: 'user' }
];

// Login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  
  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET);
  res.json({ token, user: { username: user.username, role: user.role } });
});

// Dashboard data
app.get('/api/dashboard', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  
  try {
    const user = jwt.verify(token, JWT_SECRET);
    res.json({
      message: `Welcome ${user.username}!`,
      role: user.role,
      data: user.role === 'admin' ? ['Admin Panel', 'User Management'] : ['Profile', 'Settings']
    });
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
});

const server = app.listen(PORT, () => {
  const actualPort = server.address().port;
  console.log(`Server running on http://localhost:${actualPort}`);
});