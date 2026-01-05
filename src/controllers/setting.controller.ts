import { Request, Response, NextFunction } from 'express';
import Setting from '../models/setting.model';

// @desc    Get all settings
// @route   GET /api/settings
// @access  Private/Admin
export const getSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const settings = await Setting.findAll();
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

// @desc    Update settings
// @route   PUT /api/settings
// @access  Private/Admin
export const updateSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const settingsToUpdate: { key: string; value: string }[] = req.body;

    for (const setting of settingsToUpdate) {
      await Setting.update({ value: setting.value }, { where: { key: setting.key } });
    }

    const updatedSettings = await Setting.findAll();
    res.json({ success: true, data: updatedSettings });
  } catch (error) {
    next(error);
  }
};
