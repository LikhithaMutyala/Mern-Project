const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

app.use('/api/auth',       require('./routes/auth'));
app.use('/api/employees',  require('./routes/employees'));
app.use('/api/salary',     require('./routes/salary'));
app.use('/api/attendance', require('./routes/attendance'));

app.get('/', (req, res) => res.json({ message: 'EMS API ✓' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server error' });
});

// ── Auto-seed Admin from .env on first startup ──────────────────────────────
async function seedAdmin() {
  const User = require('./models/User');
  const existing = await User.findOne({ role: 'admin' });
  if (existing) {
    console.log(`✓ Admin already exists: ${existing.email}`);
    return;
  }

  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.warn('⚠️  ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD not set in .env — skipping admin seed');
    return;
  }

  await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' });
  console.log(`✓ Admin seeded from .env → ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
}

// ── Connect to MongoDB then start server ────────────────────────────────────
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✓ MongoDB connected');
    await seedAdmin();
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`✓ Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('✗ MongoDB connection failed:', err.message);
    process.exit(1);
  });
