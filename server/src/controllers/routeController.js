import { dataService } from '../config/db.js';
import { findShortestPath } from '../services/pathfinding.js';
import { WAYPOINT_NODES } from '../seedData.js';

export async function calculateRoute(req, res) {
  try {
    const { from = 'gate', to } = req.query;

    if (!to) {
      return res.status(400).json({
        success: false,
        error: "Query parameter 'to' (destination location code or waypoint node) is required.",
      });
    }

    const locations = await dataService.getLocations();
    const walkways = await dataService.getWalkways();

    // Resolve 'from' node
    let startNodeId = from;
    let startLocation = locations.find((l) => l.code.toUpperCase() === from.toUpperCase());
    if (startLocation) {
      startNodeId = startLocation.walkwayNodeId;
    } else if (!WAYPOINT_NODES[startNodeId]) {
      // Default to main gate if not found
      startNodeId = 'gate';
      startLocation = locations.find((l) => l.code === 'ENTRY-GATE');
    }

    // Resolve 'to' node
    let targetNodeId = to;
    let targetLocation = locations.find((l) => l.code.toUpperCase() === to.toUpperCase());
    if (targetLocation) {
      targetNodeId = targetLocation.walkwayNodeId;
    } else if (!WAYPOINT_NODES[targetNodeId]) {
      return res.status(404).json({
        success: false,
        error: `Destination '${to}' does not match any recognized campus block or waypoint node.`,
      });
    }

    // Execute Dijkstra Shortest Path
    const pathResult = findShortestPath(startNodeId, targetNodeId, walkways, WAYPOINT_NODES);

    res.json({
      success: true,
      data: {
        from: {
          nodeId: startNodeId,
          location: startLocation || { name: WAYPOINT_NODES[startNodeId]?.name || startNodeId },
        },
        to: {
          nodeId: targetNodeId,
          location: targetLocation || { name: WAYPOINT_NODES[targetNodeId]?.name || targetNodeId },
        },
        ...pathResult,
        securityNotice:
          'Security-friendly constraint: Showing block-level exteriors and walkways only — internal floor plans are restricted for campus safety.',
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}
