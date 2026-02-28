import { Router } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAdmin);

const productSchema = z.object({
  name: z.string().min(2),
  brand: z.string().min(1),
  price: z.number().positive(),
  discountPrice: z.number().positive().nullable().optional(),
  stock: z.number().int().min(0),
  condition: z.enum(['new', 'used']),
  ram: z.string(),
  storage: z.string(),
  cpu: z.string(),
  camera: z.string(),
  battery: z.string(),
  screen: z.string(),
  os: z.string(),
  description: z.string().min(10),
  images: z.array(z.string()).optional(),
  featured: z.boolean().optional(),
  rating: z.number().min(0).max(5).optional(),
});

// Dashboard stats
router.get('/stats', async (req, res, next) => {
  try {
    const [totalOrders, totalProducts, totalUsers, orders] = await Promise.all([
      prisma.order.count(),
      prisma.product.count(),
      prisma.user.count(),
      prisma.order.findMany({ select: { total: true, status: true } }),
    ]);

    const totalRevenue = orders.filter(o => o.status !== 'canceled').reduce((s, o) => s + o.total, 0);
    const statusCounts = orders.reduce((acc, o) => { acc[o.status] = (acc[o.status] || 0) + 1; return acc; }, {});

    const topProducts = await prisma.product.findMany({
      orderBy: { soldCount: 'desc' },
      take: 5,
      select: { id: true, name: true, brand: true, soldCount: true, images: true },
    });

    res.json({
      totalOrders, totalProducts, totalUsers, totalRevenue, statusCounts,
      topProducts: topProducts.map(p => ({ ...p, images: JSON.parse(p.images) })),
    });
  } catch (e) { next(e); }
});

// Products CRUD
router.get('/products', async (req, res, next) => {
  try {
    const products = await prisma.product.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(products.map(p => ({ ...p, images: JSON.parse(p.images) })));
  } catch (e) { next(e); }
});

router.post('/products', async (req, res, next) => {
  try {
    const data = productSchema.parse(req.body);
    const product = await prisma.product.create({
      data: { ...data, images: JSON.stringify(data.images || []) },
    });
    res.status(201).json({ ...product, images: JSON.parse(product.images) });
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: e.errors });
    next(e);
  }
});

router.put('/products/:id', async (req, res, next) => {
  try {
    const data = productSchema.partial().parse(req.body);
    const updateData = { ...data };
    if (data.images) updateData.images = JSON.stringify(data.images);
    const product = await prisma.product.update({ where: { id: parseInt(req.params.id) }, data: updateData });
    res.json({ ...product, images: JSON.parse(product.images) });
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: e.errors });
    next(e);
  }
});

router.delete('/products/:id', async (req, res, next) => {
  try {
    await prisma.product.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (e) { next(e); }
});

// Orders management
router.get('/orders', async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const where = status ? { status } : {};
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where, skip, take: parseInt(limit),
        include: { items: { include: { product: { select: { name: true, images: true } } } }, user: { select: { name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.order.count({ where }),
    ]);
    const parsed = orders.map(o => ({
      ...o,
      items: o.items.map(i => ({ ...i, product: { ...i.product, images: JSON.parse(i.product.images) } })),
    }));
    res.json({ orders: parsed, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (e) { next(e); }
});

router.put('/orders/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    const valid = ['pending', 'processing', 'shipped', 'delivered', 'canceled'];
    if (!valid.includes(status)) return res.status(400).json({ error: 'حالة غير صحيحة' });
    const order = await prisma.order.update({ where: { id: parseInt(req.params.id) }, data: { status } });
    res.json(order);
  } catch (e) { next(e); }
});

// All users
router.get('/users', async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, role: true, createdAt: true }, orderBy: { createdAt: 'desc' } });
    res.json(users);
  } catch (e) { next(e); }
});

export default router;
