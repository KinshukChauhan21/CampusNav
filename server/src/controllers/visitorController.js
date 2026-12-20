import { dataService } from '../config/db.js';

/**
 * Register a new visitor
 * POST /api/visitors
 */
export async function registerVisitor(req, res) {
  try {
    const { fullName, phone, email, address, purpose, destinationBlock, destinationName } = req.body;

    if (!fullName || !phone || !address) {
      return res.status(400).json({
        success: false,
        error: 'Full Name, Phone number, and Address are required.',
      });
    }

    const visitor = await dataService.registerVisitor({
      fullName,
      phone,
      email: email || '',
      address,
      purpose: purpose || 'Admission Inquiry',
      destinationBlock: destinationBlock || 'D-BLOCK',
      destinationName: destinationName || 'Academic Block D',
    });

    res.status(201).json({
      success: true,
      message: 'Visitor registered successfully.',
      data: visitor,
    });
  } catch (error) {
    console.error('Error registering visitor:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to register visitor: ' + error.message,
    });
  }
}

/**
 * Get all registered visitors (for Admin/Security log)
 * GET /api/visitors
 */
export async function getAllVisitors(req, res) {
  try {
    const visitors = await dataService.getVisitors();
    res.json({
      success: true,
      count: visitors.length,
      data: visitors,
    });
  } catch (error) {
    console.error('Error fetching visitors:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch visitors: ' + error.message,
    });
  }
}

/**
 * Delete a visitor entry
 * DELETE /api/visitors/:id
 */
export async function deleteVisitor(req, res) {
  try {
    const { id } = req.params;
    const deleted = await dataService.deleteVisitor(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Visitor record not found.',
      });
    }
    res.json({
      success: true,
      message: 'Visitor record removed.',
      data: deleted,
    });
  } catch (error) {
    console.error('Error deleting visitor:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete visitor: ' + error.message,
    });
  }
}
