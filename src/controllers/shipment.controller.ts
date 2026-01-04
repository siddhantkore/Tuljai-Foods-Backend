import { Request, Response, NextFunction } from 'express';
import Shipment from '../models/shipment.model';
import Tracking from '../models/tracking.model';
import AppError from '../utils/AppError.utils';

// @desc    Create a shipment for an order
// @route   POST /api/shipments
// @access  Private/Admin
export const createShipment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { orderId, carrierId, trackingNumber } = req.body;
    const shipment = await Shipment.create({ orderId, carrierId, trackingNumber, status: 'PENDING' });

    // Add initial tracking entry
    await Tracking.create({
      shipmentId: shipment.id,
      status: 'Order Placed',
      location: 'Warehouse',
      timestamp: new Date(),
    });

    res.status(201).json({ success: true, data: shipment });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a shipment's status and add a tracking entry
// @route   PUT /api/shipments/:id
// @access  Private/Admin
export const updateShipmentStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, location } = req.body;
    const shipment = await Shipment.findByPk(req.params.id);

    if (!shipment) {
      return next(new AppError('Shipment not found', 404));
    }

    shipment.status = status;
    await shipment.save();

    await Tracking.create({
      shipmentId: shipment.id,
      status,
      location,
      timestamp: new Date(),
    });

    res.json({ success: true, data: shipment });
  } catch (error) {
    next(error);
  }
};

// @desc    Get tracking information for a shipment
// @route   GET /api/shipments/:trackingNumber/track
// @access  Public
export const trackShipment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const shipment = await Shipment.findOne({
      where: { trackingNumber: req.params.trackingNumber },
      include: [Tracking],
    });

    if (!shipment) {
      return next(new AppError('Shipment not found', 404));
    }

    res.json({ success: true, data: shipment });
  } catch (error) {
    next(error);
  }
};
