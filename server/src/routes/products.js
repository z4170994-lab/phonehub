import { Router } from 'express';
import prisma from '../lib/prisma.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { brand, condition, minPrice, maxPrice, ram, storage, search, sort, page = 1, limit = 12, featured } = req.query;

    const where = {};
    if (brand) where.brand = brand;
    if (condition) where.condition = condition;
    if (ram) where.ram = ram;
    if (storage) where.storage = storage;
    if (featured === 'true') where.featured = true;
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { brand: { contains: search } },
        { cpu: { contains: search } },
        { description: { contains: search } },
      ];
    }

    let orderBy = { createdAt: 'desc' };
    if (sort === 'price_asc') orderBy = { price: 'asc' };
    else if (sort === 'price_desc') orderBy = { price: 'desc' };
    else if (sort === 'newest') orderBy = { createdAt: 'desc' };
    else if (sort === 'best_selling') orderBy = { soldCount: 'desc' };
    else if (sort === 'rating') orderBy = { rating: 'desc' };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [products, total] = await Promise.all([
      prisma.product.findMany({ where, orderBy, skip, take: parseInt(limit) }),
      prisma.product.count({ where }),
    ]);

    const parsed = products.map(p => ({ ...p, images: JSON.parse(p.images) }));
    res.json({ products: parsed, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (e) { next(e); }
});

router.get('/brands', async (req, res, next) => {
  try {
    const brands = await prisma.product.findMany({ select: { brand: true }, distinct: ['brand'] });
    res.json(brands.map(b => b.brand));
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!product) return res.status(404).json({ error: 'المنتج غير موجود' });

    const similar = await prisma.product.findMany({
      where: { brand: product.brand, id: { not: product.id } },
      take: 4,
    });

    res.json({
      ...product,
      images: JSON.parse(product.images),
      similar: similar.map(p => ({ ...p, images: JSON.parse(p.images) })),
    });
  } catch (e) { next(e); }
});

export default router;
