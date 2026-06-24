const express = require('express');
const path = require('path');
const app = express();
app.use(express.json());

// Sample product data
const products = [
  { id: 1, name: 'Classic Tee', price: 19.99, description: '100% cotton classic tee.' , image: '/images/tee.svg'},
  { id: 2, name: 'Running Sneakers', price: 79.99, description: 'Comfortable running shoes.' , image: '/images/sneakers.svg'},
  { id: 3, name: 'Leather Wallet', price: 39.99, description: 'Genuine leather wallet.' , image: '/images/wallet.svg'}
];

const orders = [];

// Serve static frontend
app.use(express.static(path.join(__dirname, 'public')));

// API: list products
app.get('/api/products', (req, res) => {
  res.json(products);
});

// API: product details
app.get('/api/products/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const p = products.find(x => x.id === id);
  if (!p) return res.status(404).json({ error: 'Product not found' });
  res.json(p);
});

// API: create order
app.post('/api/orders', (req, res) => {
  const { customer, items } = req.body;
  if (!customer || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Invalid order payload' });
  }
  const id = orders.length + 1;
  const total = items.reduce((s, it) => s + (it.price * it.quantity), 0);
  const order = { id, customer, items, total, createdAt: new Date().toISOString() };
  orders.push(order);
  res.status(201).json({ orderId: id });
});

// API: list orders (for demo)
app.get('/api/orders', (req, res) => {
  res.json(orders);
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server listening on http://localhost:${port}`));
