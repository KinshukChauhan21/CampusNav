import { dataService } from '../config/db.js';

export async function getAllLocations(req, res) {
  try {
    const { category, search } = req.query;
    let locations = await dataService.getLocations();

    if (category && category !== 'All') {
      locations = locations.filter((loc) => loc.category.toLowerCase() === category.toLowerCase());
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      locations = locations.filter((loc) => {
        const nameMatch = loc.name.toLowerCase().includes(q);
        const codeMatch = loc.code.toLowerCase().includes(q);
        const descMatch = (loc.description || '').toLowerCase().includes(q);
        const officeMatch = (loc.offices || []).some((off) => off.toLowerCase().includes(q));
        return nameMatch || codeMatch || descMatch || officeMatch;
      });
    }

    res.json({ success: true, count: locations.length, data: locations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function getLocationByCode(req, res) {
  try {
    const { code } = req.params;
    const location = await dataService.getLocationByCode(code);
    if (!location) {
      return res.status(404).json({ success: false, error: `Location '${code}' not found.` });
    }
    res.json({ success: true, data: location });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function createLocation(req, res) {
  try {
    const { name, code, category, offices, description, x, y, walkwayNodeId, floorCount, badgeColor } = req.body;
    if (!name || !code || !category || x === undefined || y === undefined || !walkwayNodeId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: name, code, category, x, y, walkwayNodeId',
      });
    }

    const existing = await dataService.getLocationByCode(code);
    if (existing) {
      return res.status(409).json({ success: false, error: `Location code '${code}' already exists.` });
    }

    const created = await dataService.createLocation({
      name,
      code: code.toUpperCase(),
      category,
      offices: Array.isArray(offices) ? offices : (offices || '').split(',').map((s) => s.trim()).filter(Boolean),
      description: description || '',
      x: Number(x),
      y: Number(y),
      walkwayNodeId,
      floorCount: Number(floorCount) || 4,
      badgeColor: badgeColor || '#002B49',
    });

    res.status(201).json({ success: true, data: created });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function updateLocation(req, res) {
  try {
    const { code } = req.params;
    const update = { ...req.body };
    if (update.offices && typeof update.offices === 'string') {
      update.offices = update.offices.split(',').map((s) => s.trim()).filter(Boolean);
    }
    if (update.x !== undefined) update.x = Number(update.x);
    if (update.y !== undefined) update.y = Number(update.y);

    const updated = await dataService.updateLocation(code, update);
    if (!updated) {
      return res.status(404).json({ success: false, error: `Location '${code}' not found.` });
    }
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function deleteLocation(req, res) {
  try {
    const { code } = req.params;
    const deleted = await dataService.deleteLocation(code);
    if (!deleted) {
      return res.status(404).json({ success: false, error: `Location '${code}' not found.` });
    }
    res.json({ success: true, message: `Location '${code}' deleted.`, data: deleted });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}
