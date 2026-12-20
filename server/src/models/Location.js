import mongoose from 'mongoose';

/**
 * Campus Location / Building Schema
 * Stores block details, category, associated administrative/academic offices,
 * 2D map canvas coordinates (based on 800x600 viewBox), and graph node association.
 */
const LocationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['Administrative', 'Academic', 'Facilities', 'Hostels'],
    },
    offices: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
      default: '',
    },
    // Map Canvas Coordinates (viewBox: 0 0 800 600)
    x: {
      type: Number,
      required: true,
    },
    y: {
      type: Number,
      required: true,
    },
    // Associated Waypoint Graph Node ID for routing
    walkwayNodeId: {
      type: String,
      required: true,
    },
    floorCount: {
      type: Number,
      default: 4,
    },
    badgeColor: {
      type: String,
      default: '#002B49',
    },
    icon: {
      type: String,
      default: 'Building',
    },
  },
  {
    timestamps: true,
  }
);

// Virtual index for searching offices and block names
LocationSchema.index({ name: 'text', code: 'text', offices: 'text', description: 'text' });

export default mongoose.model('Location', LocationSchema);
