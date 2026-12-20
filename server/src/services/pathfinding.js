import { WAYPOINT_NODES } from '../seedData.js';

/**
 * Dijkstra Shortest-Path Graph Algorithm for GCET Campus Walkway Network
 *
 * Traverses pedestrian walkways, dynamically avoids edges marked as blocked (maintenance),
 * calculates walking distance, estimated duration (at ~1.2 m/s), and produces
 * human-friendly step-by-step landmark directions.
 */
export function findShortestPath(startNodeId, targetNodeId, walkways, customNodes = null) {
  const nodes = customNodes || WAYPOINT_NODES;

  if (!nodes[startNodeId]) {
    throw new Error(`Starting node '${startNodeId}' is not recognized on campus map.`);
  }
  if (!nodes[targetNodeId]) {
    throw new Error(`Destination node '${targetNodeId}' is not recognized on campus map.`);
  }

  // Trivial case: already at destination
  if (startNodeId === targetNodeId) {
    const node = nodes[startNodeId];
    return {
      success: true,
      found: true,
      totalDistanceMeters: 0,
      walkingDurationMinutes: 0,
      pathNodes: [node.id],
      pathCoordinates: [{ x: node.x, y: node.y, name: node.name, id: node.id }],
      svgPointsString: `${node.x},${node.y}`,
      steps: [
        {
          stepNumber: 1,
          instruction: `You are already at ${node.name}.`,
          distanceMeters: 0,
          fromNode: node.name,
          toNode: node.name,
        },
      ],
      isRerouted: false,
    };
  }

  // 1. Build Adjacency List (Bi-directional walkways, filtering out blocked maintenance edges)
  const adjacency = {};
  Object.keys(nodes).forEach((nId) => {
    adjacency[nId] = [];
  });

  let blockedCount = 0;
  walkways.forEach((edge) => {
    if (edge.isBlocked) {
      blockedCount++;
      return; // Skip blocked walkways
    }

    const { sourceNodeId, targetNodeId: destNodeId, distanceMeters, directionHint, name, edgeId } = edge;
    if (adjacency[sourceNodeId] && adjacency[destNodeId]) {
      adjacency[sourceNodeId].push({
        neighbor: destNodeId,
        weight: distanceMeters,
        hint: directionHint,
        edgeName: name,
        edgeId,
      });
      adjacency[destNodeId].push({
        neighbor: sourceNodeId,
        weight: distanceMeters,
        hint: directionHint,
        edgeName: name,
        edgeId,
      });
    }
  });

  // 2. Dijkstra Execution
  const distances = {};
  const previous = {};
  const unvisited = new Set(Object.keys(nodes));

  Object.keys(nodes).forEach((nId) => {
    distances[nId] = Infinity;
  });
  distances[startNodeId] = 0;

  while (unvisited.size > 0) {
    // Find node with minimum distance
    let current = null;
    let minDistance = Infinity;

    for (const node of unvisited) {
      if (distances[node] < minDistance) {
        minDistance = distances[node];
        current = node;
      }
    }

    if (current === null || minDistance === Infinity) {
      break; // No further reachable nodes
    }

    if (current === targetNodeId) {
      break; // Target reached
    }

    unvisited.delete(current);

    // Relax neighbors
    const neighbors = adjacency[current] || [];
    for (const edge of neighbors) {
      if (!unvisited.has(edge.neighbor)) continue;

      const alt = distances[current] + edge.weight;
      if (alt < distances[edge.neighbor]) {
        distances[edge.neighbor] = alt;
        previous[edge.neighbor] = {
          fromNode: current,
          weight: edge.weight,
          hint: edge.hint,
          edgeName: edge.edgeName,
          edgeId: edge.edgeId,
        };
      }
    }
  }

  // Check if destination is reachable
  if (distances[targetNodeId] === Infinity) {
    return {
      success: true,
      found: false,
      message:
        blockedCount > 0
          ? 'Destination is currently unreachable due to active maintenance closures on connecting walkways.'
          : 'No walking path connects these two locations on the campus network.',
      totalDistanceMeters: 0,
      walkingDurationMinutes: 0,
      pathNodes: [],
      pathCoordinates: [],
      svgPointsString: '',
      steps: [],
      isRerouted: false,
    };
  }

  // 3. Reconstruct Path
  const pathNodeIds = [];
  const edgeTraversals = [];
  let curr = targetNodeId;

  while (curr !== startNodeId) {
    pathNodeIds.unshift(curr);
    const prevInfo = previous[curr];
    edgeTraversals.unshift({
      toNode: curr,
      fromNode: prevInfo.fromNode,
      distance: prevInfo.weight,
      hint: prevInfo.hint,
      edgeName: prevInfo.edgeName,
      edgeId: prevInfo.edgeId,
    });
    curr = prevInfo.fromNode;
  }
  pathNodeIds.unshift(startNodeId);

  // 4. Build SVG coordinate polyline
  const pathCoordinates = pathNodeIds.map((id) => {
    const node = nodes[id];
    return {
      id,
      name: node.name,
      x: node.x,
      y: node.y,
    };
  });

  const svgPointsString = pathCoordinates.map((c) => `${c.x},${c.y}`).join(' ');

  // 5. Generate Numbered Step-by-Step Directions
  const steps = [];
  let cumulativeDist = 0;

  edgeTraversals.forEach((trav, idx) => {
    cumulativeDist += trav.distance;
    const fromName = nodes[trav.fromNode]?.name || trav.fromNode;
    const toName = nodes[trav.toNode]?.name || trav.toNode;

    let instruction = trav.hint;
    if (idx === 0) {
      instruction = `Start at ${fromName}. ${trav.hint}.`;
    } else if (idx === edgeTraversals.length - 1) {
      instruction = `${trav.hint}. Arrive at destination: ${toName}.`;
    }

    steps.push({
      stepNumber: idx + 1,
      instruction,
      distanceMeters: trav.distance,
      cumulativeDistanceMeters: cumulativeDist,
      fromNode: fromName,
      toNode: toName,
      edgeName: trav.edgeName,
    });
  });

  const totalDistance = distances[targetNodeId];
  // Average campus walking speed: ~1.2 m/s (72 meters per minute)
  const walkingMinutes = Math.max(1, Math.round(totalDistance / 72));

  return {
    success: true,
    found: true,
    totalDistanceMeters: totalDistance,
    walkingDurationMinutes: walkingMinutes,
    pathNodes: pathNodeIds,
    pathCoordinates,
    svgPointsString,
    steps,
    blockedWalkwaysCount: blockedCount,
    isRerouted: blockedCount > 0,
  };
}
