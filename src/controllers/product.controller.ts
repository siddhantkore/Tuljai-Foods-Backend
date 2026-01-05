import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import Product from '../models/product.model';
import ProductMedia, { MediaType } from '../models/productMedia.model';
import { deleteFromCloudinary } from '../utils/cloudinary.utils';
import AppError from '../utils/AppError.utils';

// @desc    Get all products
// @route   GET /api/products
// @access  Public
export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, minPrice, maxPrice, sort, page = 1, limit = 10 } = req.query;

    const where: any = { isActive: true };

    if (category) where.category = category;
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = minPrice;
      if (maxPrice) where.price[Op.lte] = maxPrice;
    }

    const order: any = [];
    if (sort === 'price_asc') order.push(['price', 'ASC']);
    else if (sort === 'price_desc') order.push(['price', 'DESC']);
    else if (sort === 'rating') order.push(['averageRating', 'DESC']);
    else if (sort === 'sold') order.push(['soldQuantity', 'DESC']);

    const offset = (Number(page) - 1) * Number(limit);

    const products = await Product.findAndCountAll({
      include: [{ model: ProductMedia, as: 'media' }],
      where,
      order,
      limit: Number(limit),
      offset,
    });

    res.json({
      success: true,
      data: products.rows,
      pagination: {
        total: products.count,
        page: Number(page),
        pages: Math.ceil(products.count / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
export const getProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: ProductMedia, as: 'media' }]
    });
    if (!product || !product.isActive) {
      return next(new AppError('Product not found', 404));
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Admin
export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await Product.create(req.body);

    const files = req.files as Express.Multer.File[];
    if (files && files.length > 0) {
      const mediaFiles = files.map(file => ({
        productId: product.id,
        url: file.path,
        type: file.mimetype.startsWith('video') ? MediaType.VIDEO : MediaType.IMAGE,
      }));
      await ProductMedia.bulkCreate(mediaFiles);
    }

    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Admin
export const updateProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    await product.update(req.body);

    const { mediaToDelete } = req.body;

    if (mediaToDelete) {
      const mediaIds = JSON.parse(mediaToDelete);
      if (Array.isArray(mediaIds) && mediaIds.length > 0) {
        const mediaToDeleteInstances = await ProductMedia.findAll({ where: { id: mediaIds } });

        for (const media of mediaToDeleteInstances) {
          const publicId = media.url.split('/').pop()?.split('.')[0];
          if (publicId) {
            await deleteFromCloudinary(publicId);
          }
        }

        await ProductMedia.destroy({ where: { id: mediaIds } });
      }
    }

    const files = req.files as Express.Multer.File[];
    if (files && files.length > 0) {
      const mediaFiles = files.map(file => ({
        productId: product.id,
        url: file.path,
        type: file.mimetype.startsWith('video') ? MediaType.VIDEO : MediaType.IMAGE,
      }));
      await ProductMedia.bulkCreate(mediaFiles);
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Admin
export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: ProductMedia, as: 'media' }],
    });

    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    if (product.media && product.media.length > 0) {
      for (const media of product.media) {
        const publicId = media.url.split('/').pop()?.split('.')[0];
        if (publicId) {
          await deleteFromCloudinary(publicId);
        }
      }
    }

    await product.destroy();

    res.json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};