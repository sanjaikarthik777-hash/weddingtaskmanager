import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

// ─── Local JSON Fallback ────────────────────────────────────────────────────

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let isUsingMongoDB = false;

export async function connectDB(mongoUri?: string) {
  const uri = mongoUri || process.env.MONGODB_URI;
  if (!uri) {
    console.log('⚠️ No MONGODB_URI provided. Falling back to Local JSON File Database.');
    isUsingMongoDB = false;
    return false;
  }

  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log('🔌 Connected to MongoDB Atlas successfully.');
    isUsingMongoDB = true;
    return true;
  } catch (error: any) {
    console.error('❌ MongoDB Connection Error:', error.message);
    console.log('⚠️ Falling back to Local JSON File Database.');
    isUsingMongoDB = false;
    return false;
  }
}

// ─── JSON File Collection (fallback) ───────────────────────────────────────

class JSONCollection<T extends { id: string; [key: string]: any }> {
  private filePath: string;

  constructor(private name: string) {
    this.filePath = path.join(DATA_DIR, `${name}.json`);
  }

  private readData(): T[] {
    try {
      if (!fs.existsSync(this.filePath)) {
        fs.writeFileSync(this.filePath, JSON.stringify([], null, 2));
        return [];
      }
      const raw = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(raw || '[]');
    } catch (e) {
      console.error(`Error reading ${this.name}.json`, e);
      return [];
    }
  }

  private writeData(data: T[]) {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
    } catch (e) {
      console.error(`Error writing ${this.name}.json`, e);
    }
  }

  public async find(filterFn?: (item: T) => boolean): Promise<T[]> {
    const data = this.readData();
    return filterFn ? data.filter(filterFn) : data;
  }

  public async findOne(filterFn: (item: T) => boolean): Promise<T | null> {
    const data = this.readData();
    return data.find(filterFn) || null;
  }

  public async findById(id: string): Promise<T | null> {
    return this.findOne((item) => item.id === id);
  }

  public async create(item: Omit<T, 'id'> & { id?: string }): Promise<T> {
    const data = this.readData();
    const newItem = {
      ...item,
      id: item.id || Math.random().toString(36).substring(2, 11) + Date.now().toString(36),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as unknown as T;
    data.push(newItem);
    this.writeData(data);
    return newItem;
  }

  public async findByIdAndUpdate(id: string, updates: Partial<T>): Promise<T | null> {
    const data = this.readData();
    const idx = data.findIndex((item) => item.id === id);
    if (idx === -1) return null;
    const updatedItem = { ...data[idx], ...updates, updatedAt: new Date().toISOString() };
    data[idx] = updatedItem;
    this.writeData(data);
    return updatedItem;
  }

  public async findByIdAndDelete(id: string): Promise<T | null> {
    const data = this.readData();
    const idx = data.findIndex((item) => item.id === id);
    if (idx === -1) return null;
    const deleted = data[idx];
    data.splice(idx, 1);
    this.writeData(data);
    return deleted;
  }
}

// ─── Mongoose Collection Adapter ────────────────────────────────────────────

class MongoCollection<T extends { id: string; [key: string]: any }> {
  constructor(private model: mongoose.Model<any>) {}

  private normalize(doc: any): T {
    if (!doc) return doc;
    const obj = doc.toJSON ? doc.toJSON() : doc;
    obj.id = obj._id ? obj._id.toString() : obj.id;
    return obj as T;
  }

  public async find(filterFn?: (item: T) => boolean): Promise<T[]> {
    const docs = await this.model.find({}).lean({ virtuals: true });
    const results = docs.map((d: any) => ({ ...d, id: d._id.toString() } as T));
    return filterFn ? results.filter(filterFn) : results;
  }

  public async findOne(filterFn: (item: T) => boolean): Promise<T | null> {
    const all = await this.find();
    return all.find(filterFn) || null;
  }

  public async findById(id: string): Promise<T | null> {
    try {
      const doc = await this.model.findById(id).lean({ virtuals: true });
      if (!doc) return null;
      return { ...(doc as any), id: (doc as any)._id.toString() } as T;
    } catch {
      return null;
    }
  }

  public async create(item: Omit<T, 'id'> & { id?: string }): Promise<T> {
    // If a hardcoded id is provided (e.g. from seed), store it but Mongo will assign _id
    const doc = await this.model.create(item);
    return this.normalize(doc);
  }

  public async findByIdAndUpdate(id: string, updates: Partial<T>): Promise<T | null> {
    try {
      const doc = await this.model.findByIdAndUpdate(
        id,
        { $set: updates },
        { new: true, runValidators: false }
      );
      return doc ? this.normalize(doc) : null;
    } catch {
      return null;
    }
  }

  public async findByIdAndDelete(id: string): Promise<T | null> {
    try {
      const doc = await this.model.findByIdAndDelete(id);
      return doc ? this.normalize(doc) : null;
    } catch {
      return null;
    }
  }
}

// ─── Dual-Mode Collection (auto-selects Mongo or JSON) ──────────────────────

class DualCollection<T extends { id: string; [key: string]: any }> {
  private jsonCol: JSONCollection<T>;
  private mongoCol: MongoCollection<T>;

  constructor(name: string, model: mongoose.Model<any>) {
    this.jsonCol = new JSONCollection<T>(name);
    this.mongoCol = new MongoCollection<T>(model);
  }

  private get col() {
    return isUsingMongoDB ? this.mongoCol : this.jsonCol;
  }

  public find(filterFn?: (item: T) => boolean) { return this.col.find(filterFn); }
  public findOne(filterFn: (item: T) => boolean) { return this.col.findOne(filterFn); }
  public findById(id: string) { return this.col.findById(id); }
  public create(item: Omit<T, 'id'> & { id?: string }) { return this.col.create(item); }
  public findByIdAndUpdate(id: string, updates: Partial<T>) { return this.col.findByIdAndUpdate(id, updates); }
  public findByIdAndDelete(id: string) { return this.col.findByIdAndDelete(id); }
}

// ─── Import Mongoose Models ──────────────────────────────────────────────────

import { UserModel } from '../models/User';
import { TaskModel } from '../models/Task';
import { GuestModel } from '../models/Guest';
import { VendorModel } from '../models/Vendor';
import { BudgetModel } from '../models/Budget';
import { TimelineModel } from '../models/Timeline';
import { NotificationModel } from '../models/Notification';
import { CommentModel } from '../models/Comment';

// ─── Database Service ────────────────────────────────────────────────────────

export const dbService = {
  get isMongo() {
    return isUsingMongoDB;
  },
  users:         new DualCollection<any>('users', UserModel),
  tasks:         new DualCollection<any>('tasks', TaskModel),
  budget:        new DualCollection<any>('budget', BudgetModel),
  guests:        new DualCollection<any>('guests', GuestModel),
  vendors:       new DualCollection<any>('vendors', VendorModel),
  timeline:      new DualCollection<any>('timeline', TimelineModel),
  notifications: new DualCollection<any>('notifications', NotificationModel),
  comments:      new DualCollection<any>('comments', CommentModel),
};
