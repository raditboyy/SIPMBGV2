import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Pastikan folder data ada
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(path.join(dataDir, 'sipmbg.db'), { verbose: console.log });

// Aktifkan Foreign Keys
db.pragma('foreign_keys = ON');

// Bikin tabel kalau belum ada
export function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS menus (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      image TEXT,
      date TEXT NOT NULL,
      calories INTEGER NOT NULL,
      protein REAL NOT NULL,
      carbs REAL NOT NULL,
      fat REAL NOT NULL,
      vitamins TEXT,
      minerals TEXT,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS feedbacks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      message TEXT NOT NULL,
      type TEXT NOT NULL,
      rating INTEGER NOT NULL,
      image TEXT,
      reply TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS nutrition_predictions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      image TEXT NOT NULL,
      food_name TEXT,
      confidence REAL,
      calories INTEGER,
      protein REAL,
      fat REAL,
      carbs REAL,
      vitamins TEXT,
      minerals TEXT,
      status TEXT,
      recommendation TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      location TEXT NOT NULL,
      address TEXT NOT NULL,
      lat REAL,
      lng REAL,
      date TEXT NOT NULL,
      status TEXT NOT NULL,
      packages INTEGER NOT NULL,
      vehicles_active INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Bikin admin default kalau tabel users kosong
  const stmt = db.prepare("SELECT COUNT(*) as count FROM users");
  const result = stmt.get();
  if (result.count === 0) {
    // Karena ini dummy, kita gak hash password dulu untuk simplisitas kecuali diminta
    // Tapi baiknya di-hash kalau sungguhan. Di sini kita biarin plain text 'admin123' 
    // karena fokus pada SQLite dan koneksi.
    const insertAdmin = db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");
    insertAdmin.run("Administrator", "admin@kemdikbud.go.id", "admin123", "admin");
    
    const insertUser = db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");
    insertUser.run("Siswa Demo", "siswa@sekolah.id", "siswa123", "user");
    console.log("Default admin & user created.");
  }
}

export default db;
