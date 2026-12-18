const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(path.join(dataDir, 'jjj_delivery.db'));

const runSql = (sql, params = []) => new Promise((resolve, reject) => {
  db.run(sql, params, function onRun(err) {
    if (err) {
      reject(err);
      return;
    }
    resolve({ id: this.lastID, changes: this.changes });
  });
});

const getOne = (sql, params = []) => new Promise((resolve, reject) => {
  db.get(sql, params, (err, row) => {
    if (err) {
      reject(err);
      return;
    }
    resolve(row || null);
  });
});

const getAll = (sql, params = []) => new Promise((resolve, reject) => {
  db.all(sql, params, (err, rows) => {
    if (err) {
      reject(err);
      return;
    }
    resolve(rows || []);
  });
});

async function initializeDatabase() {
  await runSql(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await runSql(`
    CREATE TABLE IF NOT EXISTS profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      full_name TEXT,
      phone TEXT,
      address TEXT,
      favorite_fleet TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  await runSql(`
    CREATE TABLE IF NOT EXISTS shipments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tracking_number TEXT UNIQUE NOT NULL,
      customer_name TEXT,
      customer_phone TEXT,
      pickup_address TEXT NOT NULL,
      destination_address TEXT NOT NULL,
      package_type TEXT NOT NULL,
      package_weight REAL NOT NULL,
      package_size TEXT,
      fragile INTEGER DEFAULT 0,
      fleet TEXT NOT NULL,
      estimated_distance INTEGER DEFAULT 0,
      total_price INTEGER DEFAULT 0,
      status TEXT NOT NULL,
      current_location TEXT,
      history TEXT DEFAULT '[]',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const demoUsers = [
    { email: 'admin@jjjdelivery.com', password: 'admin123' },
    { email: 'customer@jjjdelivery.com', password: 'customer123' },
  ];
  for (const demoUser of demoUsers) {
    const user = await getOne('SELECT * FROM users WHERE email = ?', [demoUser.email]);
    if (user && await bcrypt.compare(demoUser.password, user.password_hash)) {
      await runSql('DELETE FROM profiles WHERE user_id = ?', [user.id]);
      await runSql('DELETE FROM users WHERE id = ?', [user.id]);
    }
  }

  const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_INITIAL_PASSWORD || '';
  if (Boolean(adminEmail) !== Boolean(adminPassword)) {
    throw new Error('ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD must both be configured.');
  }
  if (adminEmail) {
    if (adminPassword.length < 12) {
      throw new Error('ADMIN_INITIAL_PASSWORD must be at least 12 characters long.');
    }

    const admin = await getOne('SELECT * FROM users WHERE email = ?', [adminEmail]);
    if (!admin) {
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      await runSql(
        'INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)',
        [adminEmail, passwordHash, 'Admin JJJ', 'admin']
      );
    } else if (admin.role !== 'admin') {
      throw new Error('ADMIN_EMAIL is already registered as a non-admin user.');
    }
  }

  return db;
}

module.exports = {
  db,
  getOne,
  getAll,
  runSql,
  initializeDatabase,
};
