import { Request, Response, NextFunction } from 'express';
import Carrier from '../models/carrier.model';
import AppError from '../utils/AppError.utils';

// @desc    Get all carriers
// @route   GET /api/carriers
// @access  Private/Admin
export const getCarriers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const carriers = await Carrier.findAll();
    res.json({ success: true, data: carriers });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a carrier
// @route   POST /api/carriers
// @access  Private/Admin
export const createCarrier = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const carrier = await Carrier.create(req.body);
    res.status(201).json({ success: true, data: carrier });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a carrier
// @route   PUT /api/carriers/:id
// @access  Private/Admin
export const updateCarrier = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const carrier = await Carrier.findByPk(req.params.id);
    if (!carrier) {
      return next(new AppError('Carrier not found', 404));
    }
    await carrier.update(req.body);
    res.json({ success: true, data: carrier });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a carrier
// @route   DELETE /api/carriers/:id
// @access  Private/Admin
export const deleteCarrier = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const carrier = await Carrier.findByPk(req.params.id);
    if (!carrier) {
      return next(new AppError('Carrier not found', 404));
    }
    await carrier.destroy();
    res.json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};
