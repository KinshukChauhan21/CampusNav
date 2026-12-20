import express from 'express';
import {
  getAllLocations,
  getLocationByCode,
  createLocation,
  updateLocation,
  deleteLocation,
} from '../controllers/locationController.js';
import {
  getAllWalkways,
  toggleWalkwayBlocked,
  updateWalkway,
} from '../controllers/walkwayController.js';
import { calculateRoute } from '../controllers/routeController.js';
import {
  registerVisitor,
  getAllVisitors,
  deleteVisitor,
} from '../controllers/visitorController.js';
import { dataService, getDBStatus } from '../config/db.js';

const router = express.Router();

// System Status
router.get('/status', (req, res) => {
  res.json({
    status: 'online',
    system: 'CampusNav: QR-Based Interactive Campus Navigation Application',
    institution: 'Galgotias College of Engineering and Technology (GCET)',
    location: 'Knowledge Park-II, Greater Noida',
    database: getDBStatus(),
  });
});

// Location Routes
router.get('/locations', getAllLocations);
router.get('/locations/:code', getLocationByCode);
router.post('/locations', createLocation);
router.put('/locations/:code', updateLocation);
router.delete('/locations/:code', deleteLocation);

// Walkway Routes
router.get('/walkways', getAllWalkways);
router.patch('/walkways/:edgeId/toggle', toggleWalkwayBlocked);
router.put('/walkways/:edgeId', updateWalkway);

// Route Pathfinding
router.get('/route', calculateRoute);

// Visitor Registration Routes
router.post('/visitors', registerVisitor);
router.get('/visitors', getAllVisitors);
router.delete('/visitors/:id', deleteVisitor);

// Factory Reset
router.post('/reset', async (req, res) => {
  try {
    await dataService.resetToDefaults();
    res.json({ success: true, message: 'Campus map and walkway network reset to GCET factory defaults.' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
