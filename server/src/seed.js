import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Location from './models/Location.js';
import Walkway from './models/Walkway.js';
import { INITIAL_LOCATIONS, INITIAL_WALKWAYS } from './seedData.js';

dotenv.config();

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campusnav';

async function seed() {
  console.log(`[Seed Script] Connecting to ${uri}...`);
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log('[Seed Script] Connected to MongoDB.');

    console.log('[Seed Script] Dropping existing collections...');
    await Location.deleteMany({});
    await Walkway.deleteMany({});

    console.log(`[Seed Script] Inserting ${INITIAL_LOCATIONS.length} GCET campus locations...`);
    await Location.insertMany(INITIAL_LOCATIONS);

    console.log(`[Seed Script] Inserting ${INITIAL_WALKWAYS.length} walkway network edges...`);
    await Walkway.insertMany(INITIAL_WALKWAYS);

    console.log('[Seed Script] Successfully seeded GCET CampusNav database!');
    process.exit(0);
  } catch (error) {
    console.error('[Seed Script Error]', error.message);
    process.exit(1);
  }
}

seed();
