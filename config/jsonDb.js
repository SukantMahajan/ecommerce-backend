import fs from 'fs';
import path from 'path';

const DB_FILE = path.resolve('database.json');

// Initialize database file if it doesn't exist
const initDb = () => {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], products: [], orders: [] }, null, 2));
  }
};

const readDb = () => {
  initDb();
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading JSON DB, resetting...', error);
    return { users: [], products: [], orders: [] };
  }
};

const writeDb = (data) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing to JSON DB', error);
  }
};

// Generic model representation to match mongoose API roughly
class JSONModel {
  constructor(collectionName) {
    this.collection = collectionName;
  }

  async find(query = {}) {
    const db = readDb();
    let items = db[this.collection] || [];
    
    // Simple filter matching
    return items.filter(item => {
      for (let key in query) {
        if (query[key] !== undefined && item[key] !== query[key]) {
          return false;
        }
      }
      return true;
    });
  }

  async findOne(query = {}) {
    const items = await this.find(query);
    return items.length > 0 ? items[0] : null;
  }

  async findById(id) {
    return await this.findOne({ _id: id });
  }

  async create(data) {
    const db = readDb();
    if (!db[this.collection]) {
      db[this.collection] = [];
    }
    const newItem = {
      _id: Math.random().toString(36).substring(2, 11),
      date: Date.now(),
      ...data
    };
    db[this.collection].push(newItem);
    writeDb(db);
    return newItem;
  }

  async findByIdAndUpdate(id, updateData, options = {}) {
    const db = readDb();
    const items = db[this.collection] || [];
    const index = items.findIndex(item => item._id === id);
    if (index === -1) return null;

    // Handle Mongoose-like $set or regular updates
    const updates = updateData.$set || updateData;
    items[index] = { ...items[index], ...updates };
    writeDb(db);
    return items[index];
  }

  async deleteOne(query = {}) {
    const db = readDb();
    const items = db[this.collection] || [];
    const initialLength = items.length;
    
    db[this.collection] = items.filter(item => {
      for (let key in query) {
        if (item[key] === query[key]) {
          return false;
        }
      }
      return true;
    });
    
    writeDb(db);
    return { deletedCount: initialLength - db[this.collection].length };
  }

  async deleteMany(query = {}) {
    const db = readDb();
    const items = db[this.collection] || [];
    const initialLength = items.length;

    if (Object.keys(query).length === 0) {
      db[this.collection] = [];
    } else {
      db[this.collection] = items.filter(item => {
        for (let key in query) {
          if (item[key] === query[key]) {
            return false;
          }
        }
        return true;
      });
    }

    writeDb(db);
    return { deletedCount: initialLength - db[this.collection].length };
  }

  async findByIdAndDelete(id) {
    return await this.deleteOne({ _id: id });
  }
}

export const jsonDb = {
  User: new JSONModel('users'),
  Product: new JSONModel('products'),
  Order: new JSONModel('orders')
};
