import mongoose from 'mongoose';

/**
 * Campus Walkway Graph Edge Schema
 * Represents pedestrian paths connecting landmark waypoints on campus.
 * Supports dynamic blocking for maintenance or campus security drills.
 */
const WalkwaySchema = new mongoose.Schema(
  {
    edgeId: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
    },
    sourceNodeId: {
      type: String,
      required: true,
      index: true,
    },
    targetNodeId: {
      type: String,
      required: true,
      index: true,
    },
    distanceMeters: {
      type: Number,
      required: true,
      min: 1,
    },
    // Rerouting flag: if true, pathfinding ignores this edge
    isBlocked: {
      type: Boolean,
      default: false,
    },
    blockedReason: {
      type: String,
      default: '',
    },
    // Directional hint for step-by-step navigation
    directionHint: {
      type: String,
      default: 'Proceed along walkway',
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Walkway', WalkwaySchema);
