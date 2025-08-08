import Database from 'better-sqlite3';
import path from 'path';

let db: Database.Database;

try {
  const dbPath = path.resolve(__dirname, 'devotionals.db');
  db = new Database(dbPath);
  console.log('Connected to SQLite database');
} catch (error) {
  console.error('Failed to connect to SQLite database:', error);
  process.exit(1); 
}

try {
  const devotionalsTable = `
    CREATE TABLE IF NOT EXISTS devotionals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      verse TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP DEFAULT NULL
    )
  `;
  db.exec(devotionalsTable);
  console.log('Devotionals table created successfully');
} catch (error) {
  console.error('Failed to create devotionals table:', error);
}

try {
  const usersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL
    )
  `;
  db.exec(usersTable);
  console.log('Users table created successfully');
} catch (error) {
  console.error('Failed to create users table:', error);
}

export default db;
