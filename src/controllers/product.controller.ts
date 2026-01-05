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

    if (category) {
      // Accept either category name or id
      where['$category.name$'] = category;
    }
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = Number(minPrice);
      if (maxPrice) where.price[Op.lte] = Number(maxPrice);
    }

    const order: any = [];
    if (sort === 'price_asc') order.push(['price', 'ASC']);
    else if (sort === 'price_desc') order.push(['price', 'DESC']);
    else if (sort === 'rating') order.push(['averageRating', 'DESC']);
    else if (sort === 'sold') order.push(['soldQuantity', 'DESC']);

    const offset = (Number(page) - 1) * Number(limit);

    const products = await Product.findAndCountAll({
      include: [
        { model: ProductMedia, as: 'media' },
        // include category so frontend can display category name cleanly
        { association: 'category' },
      ],
      where,
      order,
      limit: Number(limit),
      offset,
      distinct: true,
    });

    // Map to include `category` as a simple string for compatibility with frontend
    const mapped = products.rows.map((p: any) => {
      const plain = p.toJSON();
      plain.category = p.category?.name || null;
      return plain;
    });

    res.json({
      success: true,
      data: mapped,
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
      include: [{ model: ProductMedia, as: 'media' }, { association: 'category' }]
    });
    if (!product || !product.isActive) {
      return next(new AppError('Product not found', 404));
    }

    const plain = (product as any).toJSON();
    plain.category = (product as any).category?.name || null;

    res.json({
      success: true,
      data: plain,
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
    // Normalize & validate incoming data
    const payload: any = {
      name: req.body.name,
      description: req.body.description,
      price: req.body.price ? Number(req.body.price) : undefined,
      stock: req.body.stock ? Number(req.body.stock) : undefined,
    };

    // Accept either categoryId or category name from client and resolve it
    if (req.body.categoryId) {
      payload.categoryId = Number(req.body.categoryId);
    } else if (req.body.category) {
      // Lazily require Category to avoid cycles
      const Category = (await import('../models/category.model')).default;
      const categoryInstance = await Category.findOne({ where: { name: req.body.category } });
      if (!categoryInstance) {
        return next(new AppError('Invalid category', 400));
      }
      payload.categoryId = categoryInstance.id;
    }

    const product = await Product.create(payload);

    const files = req.files as Express.Multer.File[];
    if (files && files.length > 0) {
      const mediaFiles = files.map(file => ({
        productId: product.id,
        url: file.path,
        type: file.mimetype.startsWith('video') ? MediaType.VIDEO : MediaType.IMAGE,
      }));
      await ProductMedia.bulkCreate(mediaFiles);
    }

    // Include category name for frontend convenience
    const productWithCategory = (await Product.findByPk(product.id, { include: [{ association: 'category' }, { model: ProductMedia, as: 'media' }] })) as any;
    const result = productWithCategory.toJSON();
    result.category = productWithCategory.category?.name || null;

    res.status(201).json({
      success: true,
      data: result,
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

    const payload: any = {};
    if (req.body.name) payload.name = req.body.name;
    if (req.body.description) payload.description = req.body.description;
    if (req.body.price) payload.price = Number(req.body.price);
    if (req.body.stock) payload.stock = Number(req.body.stock);

    if (req.body.categoryId) {
      payload.categoryId = Number(req.body.categoryId);
    } else if (req.body.category) {
      const Category = (await import('../models/category.model')).default;
      const categoryInstance = await Category.findOne({ where: { name: req.body.category } });
      if (!categoryInstance) {
        return next(new AppError('Invalid category', 400));
      }
      payload.categoryId = categoryInstance.id;
    }

    await product.update(payload);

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

    // return updated payload with category name and media
    const updated = (await Product.findByPk(product.id, { include: [{ association: 'category' }, { model: ProductMedia, as: 'media' }] })) as any;
    const result = updated.toJSON();
    result.category = updated.category?.name || null;

    res.json({
      success: true,
      data: result,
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