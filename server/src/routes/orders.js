import { Router } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

const orderSchema = z.object({
  items: z.array(z.object({ productId: z.number(), qty: z.number().min(1) })).min(1),
  customerName: z.string().min(2),
  customerPhone: z.string().min(7),
  address: z.string().min(5),
  city: z.string().min(2),
  paymentMethod: z.enum(['cod', 'card-mock']),
});

router.post('/', async (req, res, next) => {
  try {
    const token = req.headers.authorization?.slice(7);
    let userId = null;
    if (token) {
      try {
        const jwt = await import('jsonwebtoken');
        const decoded = jwt.default.verify(token, process.env.JWT_SECRET);
        userId = decoded.id;
      } catch {}
    }

    const data = orderSchema.parse(req.body);
    const productIds = data.items.map(i => i.productId);
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });

    if (products.length !== productIds.length) return res.status(400).json({ error: 'بعض المنتجات غير موجودة' });

    let subtotal = 0;
    const itemsData = data.items.map(item => {
      const product = products.find(p => p.id === item.productId);
      const price = product.discountPrice || product.price;
      subtotal += price * item.qty;
      return { productId: item.productId, qty: item.qty, priceSnapshot: price };
    });

    const shipping = 3;
    const total = subtotal + shipping;

    const order = await prisma.order.create({
      data: {
        userId,
        subtotal,
        shipping,
        total,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        address: data.address,
        city: data.city,
        paymentMethod: data.paymentMethod,
        items: { create: itemsData },
      },
      include: { items: { include: { product: true } } },
    });

    // Update soldCount
    for (const item of data.items) {
      await prisma.product.update({
        where: { id: item.productId },
        data: { soldCount: { increment: item.qty }, stock: { decrement: item.qty } },
      });
    }

    res.status(201).json({ ...order, items: order.items.map(i => ({ ...i, product: { ...i.product, images: JSON.parse(i.product.images) } })) });
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: e.errors });
    next(e);
  }
});

router.get('/my', authenticate, async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: { items: { include: { product: { select: { name: true, images: true, brand: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
    const parsed = orders.map(o => ({
      ...o,
      items: o.items.map(i => ({
        ...i,
        product: { ...i.product, images: JSON.parse(i.product.images) },
      })),
    }));
    res.json(parsed);
  } catch (e) { next(e); }
});

export default router;
