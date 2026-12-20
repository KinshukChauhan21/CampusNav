import { dataService } from '../config/db.js';
import { WAYPOINT_NODES } from '../seedData.js';

export async function getAllWalkways(req, res) {
  try {
    const walkways = await dataService.getWalkways();
    res.json({
      success: true,
      count: walkways.length,
      data: walkways,
      waypointNodes: WAYPOINT_NODES,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function toggleWalkwayBlocked(req, res) {
  try {
    const { edgeId } = req.params;
    const { isBlocked, blockedReason } = req.body;

    const walkways = await dataService.getWalkways();
    const current = walkways.find((w) => w.edgeId === edgeId);
    if (!current) {
      return res.status(404).json({ success: false, error: `Walkway '${edgeId}' not found.` });
    }

    const nextBlockedState = isBlocked !== undefined ? Boolean(isBlocked) : !current.isBlocked;
    const reason = blockedReason !== undefined ? blockedReason : (nextBlockedState ? 'Blocked for Maintenance / Paving Work' : '');

    const updated = await dataService.updateWalkway(edgeId, {
      isBlocked: nextBlockedState,
      blockedReason: reason,
    });

    res.json({
      success: true,
      message: `Walkway '${edgeId}' is now ${nextBlockedState ? 'BLOCKED' : 'OPEN'}.`,
      data: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function updateWalkway(req, res) {
  try {
    const { edgeId } = req.params;
    const updated = await dataService.updateWalkway(edgeId, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, error: `Walkway '${edgeId}' not found.` });
    }
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}
