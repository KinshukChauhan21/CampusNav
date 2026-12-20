import mongoose from 'mongoose';
import { INITIAL_LOCATIONS, INITIAL_WALKWAYS } from '../seedData.js';
import Location from '../models/Location.js';
import Walkway from '../models/Walkway.js';
import Visitor from '../models/Visitor.js';

let isMongoConnected = false;

// In-Memory Data Store fallback
export const inMemoryStore = {
  locations: JSON.parse(JSON.stringify(INITIAL_LOCATIONS)),
  walkways: JSON.parse(JSON.stringify(INITIAL_WALKWAYS)),
  visitors: [],
};

/**
 * Connect to MongoDB with timeout; automatically falls back to in-memory store
 * so CampusNav works out-of-the-box in any environment.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campusnav';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
      connectTimeoutMS: 3000,
    });
    isMongoConnected = true;
    console.log(`[Database] Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);
    await autoSeedDatabase();
    return true;
  } catch (err) {
    isMongoConnected = false;
    console.warn(`[Database] MongoDB offline or unreachable (${err.message}).`);
    console.log(`[Database] Activated resilient in-memory data store with full GCET campus dataset.`);
    return false;
  }
}

export function getDBStatus() {
  return {
    isMongoConnected,
    mode: isMongoConnected ? 'MongoDB' : 'In-Memory Store',
  };
}

/**
 * Automatically seeds the database if empty on initial startup
 */
export async function autoSeedDatabase() {
  if (!isMongoConnected) return;

  try {
    const locCount = await Location.countDocuments();
    if (locCount === 0) {
      console.log('[Database] Seeding initial GCET locations into MongoDB...');
      await Location.insertMany(INITIAL_LOCATIONS);
    }

    const walkCount = await Walkway.countDocuments();
    if (walkCount === 0) {
      console.log('[Database] Seeding initial GCET walkways into MongoDB...');
      await Walkway.insertMany(INITIAL_WALKWAYS);
    }
    console.log('[Database] Database verification & seeding completed.');
  } catch (error) {
    console.error('[Database] Auto-seeding error:', error.message);
  }
}

// Universal Data Access Helpers (seamlessly handles MongoDB or In-Memory)
export const dataService = {
  async getLocations() {
    if (isMongoConnected) {
      return await Location.find().sort({ name: 1 });
    }
    return inMemoryStore.locations;
  },

  async getLocationByCode(code) {
    if (isMongoConnected) {
      return await Location.findOne({ code: code.toUpperCase() });
    }
    return inMemoryStore.locations.find((l) => l.code.toUpperCase() === code.toUpperCase());
  },

  async createLocation(locationData) {
    if (isMongoConnected) {
      const loc = new Location(locationData);
      return await loc.save();
    }
    const newLoc = { ...locationData, _id: 'mem_' + Date.now() };
    inMemoryStore.locations.push(newLoc);
    return newLoc;
  },

  async updateLocation(code, updateData) {
    if (isMongoConnected) {
      return await Location.findOneAndUpdate({ code: code.toUpperCase() }, updateData, { new: true });
    }
    const index = inMemoryStore.locations.findIndex((l) => l.code.toUpperCase() === code.toUpperCase());
    if (index !== -1) {
      inMemoryStore.locations[index] = { ...inMemoryStore.locations[index], ...updateData };
      return inMemoryStore.locations[index];
    }
    return null;
  },

  async deleteLocation(code) {
    if (isMongoConnected) {
      return await Location.findOneAndDelete({ code: code.toUpperCase() });
    }
    const index = inMemoryStore.locations.findIndex((l) => l.code.toUpperCase() === code.toUpperCase());
    if (index !== -1) {
      const deleted = inMemoryStore.locations.splice(index, 1);
      return deleted[0];
    }
    return null;
  },

  async getWalkways() {
    if (isMongoConnected) {
      return await Walkway.find().sort({ edgeId: 1 });
    }
    return inMemoryStore.walkways;
  },

  async updateWalkway(edgeId, updateData) {
    if (isMongoConnected) {
      return await Walkway.findOneAndUpdate({ edgeId }, updateData, { new: true });
    }
    const index = inMemoryStore.walkways.findIndex((w) => w.edgeId === edgeId);
    if (index !== -1) {
      inMemoryStore.walkways[index] = { ...inMemoryStore.walkways[index], ...updateData };
      return inMemoryStore.walkways[index];
    }
    return null;
  },

  async resetToDefaults() {
    if (isMongoConnected) {
      await Location.deleteMany({});
      await Walkway.deleteMany({});
      await Location.insertMany(INITIAL_LOCATIONS);
      await Walkway.insertMany(INITIAL_WALKWAYS);
    }
    inMemoryStore.locations = JSON.parse(JSON.stringify(INITIAL_LOCATIONS));
    inMemoryStore.walkways = JSON.parse(JSON.stringify(INITIAL_WALKWAYS));
    return true;
  },

  // Visitor Management
  async registerVisitor(visitorData) {
    const passId =
      visitorData.passId ||
      'GCET-' +
        new Date().getFullYear() +
        '-' +
        Math.floor(1000 + Math.random() * 9000);

    const now = new Date();
    const validUntil = new Date(now.getTime() + 12 * 60 * 60 * 1000); // 12 Hours Single-Day Validity

    const record = {
      ...visitorData,
      passId,
      checkInTime: visitorData.checkInTime || now,
      validUntil: visitorData.validUntil || validUntil,
      status: visitorData.status || 'Checked-In',
    };

    if (isMongoConnected) {
      try {
        const v = new Visitor(record);
        return await v.save();
      } catch (err) {
        console.warn('[Visitor] MongoDB save failed, saving to in-memory store:', err.message);
      }
    }

    const inMemRecord = { ...record, _id: 'v_' + Date.now() };
    inMemoryStore.visitors.unshift(inMemRecord);
    return inMemRecord;
  },

  async getVisitors() {
    if (isMongoConnected) {
      try {
        return await Visitor.find().sort({ createdAt: -1 });
      } catch (err) {
        console.warn('[Visitor] MongoDB fetch failed, using in-memory store');
      }
    }
    return inMemoryStore.visitors;
  },

  async deleteVisitor(idOrPass) {
    if (isMongoConnected) {
      try {
        const res = await Visitor.findOneAndDelete({
          $or: [{ _id: idOrPass }, { passId: idOrPass }],
        });
        if (res) return res;
      } catch (err) {
        // fallback
      }
    }
    const idx = inMemoryStore.visitors.findIndex(
      (v) => v._id === idOrPass || v.passId === idOrPass
    );
    if (idx !== -1) {
      return inMemoryStore.visitors.splice(idx, 1)[0];
    }
    return null;
  },
};
