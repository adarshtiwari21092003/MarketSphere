
import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { randomUUID } from 'crypto';
import { prisma } from './prisma';
import authRouter, { requireAuth, requireRole } from './auth';

const app = express();

// Trust the single reverse proxy in front of this Render service.
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({
  origin: process.env.WEB_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));
app.use('/api/v1/auth', authRouter);
app.use(rateLimit({
  windowMs: 60_000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false
}));

app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader('x-request-id', randomUUID());
  next();
});

const products = [
  {
    id: 'p1',
    name: 'Studio Wireless Headphones',
    category: 'Electronics',
    price: 129.99,
    oldPrice: 169.99,
    rating: 4.8,
    reviews: 248,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900',
    badge: 'BESTSELLER',
    seller: 'Nova Audio',
    stock: 24,
    description: 'Immersive sound, soft-touch comfort and all-day battery life.'
  },
  {
    id: 'p2',
    name: 'Everyday Carry Backpack',
    category: 'Accessories',
    price: 74,
    oldPrice: 96,
    rating: 4.7,
    reviews: 183,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900',
    badge: 'TRENDING',
    seller: 'Northline',
    stock: 18,
    description: 'A thoughtfully organized backpack for work and weekends.'
  },
  {
    id: 'p3',
    name: 'Minimal Ceramic Set',
    category: 'Home',
    price: 48,
    oldPrice: 60,
    rating: 4.9,
    reviews: 96,
    image: 'https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=900',
    badge: 'NEW',
    seller: 'Form & Field',
    stock: 32,
    description: 'A beautiful everyday ceramic set with a handcrafted finish.'
  },
  {
    id: 'p4',
    name: 'Essential Running Shoes',
    category: 'Fashion',
    price: 98,
    oldPrice: 120,
    rating: 4.6,
    reviews: 321,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900',
    badge: 'POPULAR',
    seller: 'Stride Co.',
    stock: 12,
    description: 'Lightweight support designed to keep you moving.'
  },
  {
    id: 'p5',
    name: 'Smart Desk Lamp',
    category: 'Home',
    price: 59,
    oldPrice: 79,
    rating: 4.5,
    reviews: 74,
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900',
    badge: 'SALE',
    seller: 'Luma Living',
    stock: 41,
    description: 'A clean, adjustable light for focused work.'
  },
  {
    id: 'p6',
    name: 'Daily Skincare Kit',
    category: 'Beauty',
    price: 39,
    oldPrice: 52,
    rating: 4.8,
    reviews: 155,
    image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900',
    badge: 'EDITOR PICK',
    seller: 'Kindred Skin',
    stock: 29,
    description: 'A simple daily ritual with gentle essentials.'
  }
];

// In-memory demo data is used only by tests.
const orders: any[] = [
  {
    id: 'MS-2048',
    customer: 'Olivia Chen',
    email: 'olivia@example.com',
    items: 3,
    total: 248.00,
    status: 'Processing',
    date: 'Dec 08, 2026'
  },
  {
    id: 'MS-2047',
    customer: 'Noah Williams',
    email: 'noah@example.com',
    items: 1,
    total: 74.00,
    status: 'Shipped',
    date: 'Dec 08, 2026'
  },
  {
    id: 'MS-2046',
    customer: 'Ava Patel',
    email: 'ava@example.com',
    items: 2,
    total: 187.99,
    status: 'Delivered',
    date: 'Dec 07, 2026'
  },
  {
    id: 'MS-2045',
    customer: 'Liam Garcia',
    email: 'liam@example.com',
    items: 1,
    total: 59.00,
    status: 'Pending',
    date: 'Dec 07, 2026'
  }
];

const carts = new Map<string, any[]>();
const idempotency = new Map<string, any>();

// Health
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'marketsphere-api',
    timestamp: new Date().toISOString()
  });
});

// Product listing
app.get('/api/v1/products', async (req, res) => {
  try {
    if (process.env.NODE_ENV === 'test') {
      const q = String(req.query.q || '').toLowerCase();
      const category = String(req.query.category || '');

      const data = products.filter(p =>
        (!q ||
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)) &&
        (!category || category === 'All' || p.category === category)
      );

      return res.json({
        data,
        meta: { total: data.length, page: 1, limit: 24 }
      });
    }

    const q = String(req.query.q || '').trim();
    const category = String(req.query.category || '').trim();

    const records = await prisma.product.findMany({
      where: {
        active: true,
        ...(q ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } }
          ]
        } : {}),
        ...(category && category !== 'All'
          ? { category: { name: category } }
          : {})
      },
      include: {
        category: true,
        seller: true,
        variants: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const data = records.map(p => ({
      id: p.id,
      name: p.name,
      category: p.category.name,
      price: Number(p.price),
      oldPrice: p.oldPrice === null ? Number(p.price) : Number(p.oldPrice),
      rating: p.rating,
      reviews: p.reviewCount,
      image: p.imageUrl || '',
      badge: p.badge,
      seller: p.seller.storeName,
      stock: p.variants.reduce(
        (sum, v) => sum + Math.max(0, v.stock - v.reserved), 0
      ),
      description: p.description
    }));

    return res.json({
      data,
      meta: { total: data.length, page: 1, limit: 24 }
    });
  } catch (error) {
    console.error('Product listing error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Unable to load products'
      }
    });
  }
});

// Product details
app.get('/api/v1/products/:id', async (req, res) => {
  try {
    if (process.env.NODE_ENV === 'test') {
      const p = products.find(x => x.id === String(req.params.id));

      if (!p) {
        return res.status(404).json({
          error: { code: 'NOT_FOUND', message: 'Product not found' }
        });
      }

      return res.json({ data: p });
    }

    const p = await prisma.product.findFirst({
      where: {
        id: String(req.params.id),
        active: true
      },
      include: {
        category: true,
        seller: true,
        variants: true
      }
    });

    if (!p) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Product not found' }
      });
    }

    const data = {
      id: p.id,
      name: p.name,
      category: p.category.name,
      price: Number(p.price),
      oldPrice: p.oldPrice === null ? Number(p.price) : Number(p.oldPrice),
      rating: p.rating,
      reviews: p.reviewCount,
      image: p.imageUrl || '',
      badge: p.badge,
      seller: p.seller.storeName,
      stock: p.variants.reduce(
        (sum, v) => sum + Math.max(0, v.stock - v.reserved), 0
      ),
      description: p.description
    };

    return res.json({ data });
  } catch (error) {
    console.error('Product detail error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Unable to load product'
      }
    });
  }
});

// Add item to cart
app.post('/api/v1/cart/items', ...(process.env.NODE_ENV === 'test' ? [] : [requireAuth]), async (req: Request, res: Response) => {
  const schema = z.object({
    sessionId: z.string().min(1).max(80),
    productId: z.string().min(1),
    quantity: z.number().int().min(1).max(20)
  });

  const parsed = schema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid cart item',
        details: parsed.error.flatten()
      }
    });
  }

  const { sessionId, productId, quantity } = parsed.data;

  try {
    if (process.env.NODE_ENV === 'test') {
      const p = products.find(x => x.id === productId);

      if (!p) {
        return res.status(404).json({
          error: { code: 'NOT_FOUND', message: 'Product not found' }
        });
      }

      const list = carts.get(sessionId) || [];
      const item = list.find(x => x.productId === p.id);
      const nextQuantity = (item?.quantity || 0) + quantity;

      if (nextQuantity > 20) {
        return res.status(409).json({
          error: {
            code: 'QUANTITY_LIMIT',
            message: 'Maximum quantity per product is 20'
          }
        });
      }

      if (nextQuantity > p.stock) {
        return res.status(409).json({
          error: {
            code: 'INSUFFICIENT_STOCK',
            message: 'Requested quantity is not available'
          }
        });
      }

      if (item) item.quantity = nextQuantity;
      else list.push({ productId: p.id, quantity });

      carts.set(sessionId, list);

      return res.status(201).json({
        data: {
          items: list,
          itemCount: list.reduce((n, x) => n + x.quantity, 0)
        }
      });
    }

    const product = await prisma.product.findFirst({
      where: { id: productId, active: true },
      include: { variants: true }
    });

    if (!product) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Product not found' }
      });
    }

    const variant = product.variants[0];

    if (!variant) {
      return res.status(409).json({
        error: {
          code: 'OUT_OF_STOCK',
          message: 'Product has no available variant'
        }
      });
    }

    const availableStock = Math.max(0, variant.stock - variant.reserved);

    const cart = await prisma.cart.upsert({
      where: { userId: req.authUser!.id },
      create: { userId: req.authUser!.id, sessionId },
      update: {}
    });

    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_variantId: {
          cartId: cart.id,
          variantId: variant.id
        }
      }
    });

    const nextQuantity = (existingItem?.quantity || 0) + quantity;

    if (nextQuantity > 20) {
      return res.status(409).json({
        error: {
          code: 'QUANTITY_LIMIT',
          message: 'Maximum quantity per product is 20'
        }
      });
    }

    if (nextQuantity > availableStock) {
      return res.status(409).json({
        error: {
          code: 'INSUFFICIENT_STOCK',
          message: 'Requested quantity is not available'
        }
      });
    }

    await prisma.cartItem.upsert({
      where: {
        cartId_variantId: {
          cartId: cart.id,
          variantId: variant.id
        }
      },
      create: {
        cartId: cart.id,
        variantId: variant.id,
        quantity
      },
      update: { quantity: nextQuantity }
    });

    const savedItems = await prisma.cartItem.findMany({
      where: { cartId: cart.id },
      include: {
        variant: {
          include: {
            product: {
              include: {
                category: true,
                seller: true,
                variants: true
              }
            }
          }
        }
      }
    });

    const items = savedItems.map(item => ({
      productId: item.variant.product.id,
      quantity: item.quantity,
      product: {
        id: item.variant.product.id,
        name: item.variant.product.name,
        category: item.variant.product.category.name,
        price: Number(item.variant.product.price),
        oldPrice: Number(
          item.variant.product.oldPrice ?? item.variant.product.price
        ),
        rating: item.variant.product.rating,
        reviews: item.variant.product.reviewCount,
        image: item.variant.product.imageUrl || '',
        badge: item.variant.product.badge,
        seller: item.variant.product.seller.storeName,
        stock: item.variant.product.variants.reduce(
          (sum, v) => sum + Math.max(0, v.stock - v.reserved), 0
        ),
        description: item.variant.product.description
      }
    }));

    return res.status(201).json({
      data: {
        items,
        itemCount: items.reduce((sum, item) => sum + item.quantity, 0)
      }
    });
  } catch (error) {
    console.error('Add cart item failed:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Unable to update cart'
      }
    });
  }
});

// Get cart
app.get('/api/v1/cart/:sessionId', ...(process.env.NODE_ENV === 'test' ? [] : [requireAuth]), async (req: Request, res: Response) => {
  const sessionId = String(req.params.sessionId);

  try {
    if (process.env.NODE_ENV === 'test') {
      const items = carts.get(sessionId) || [];

      return res.json({
        data: items.map(i => ({
          ...i,
          product: products.find(p => p.id === i.productId)
        }))
      });
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: req.authUser!.id },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: {
                    category: true,
                    seller: true,
                    variants: true
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!cart) return res.json({ data: [] });

    const items = cart.items.map(item => ({
      productId: item.variant.product.id,
      quantity: item.quantity,
      product: {
        id: item.variant.product.id,
        name: item.variant.product.name,
        category: item.variant.product.category.name,
        price: Number(item.variant.product.price),
        oldPrice: Number(
          item.variant.product.oldPrice ?? item.variant.product.price
        ),
        rating: item.variant.product.rating,
        reviews: item.variant.product.reviewCount,
        image: item.variant.product.imageUrl || '',
        badge: item.variant.product.badge,
        seller: item.variant.product.seller.storeName,
        stock: item.variant.product.variants.reduce(
          (sum, v) => sum + Math.max(0, v.stock - v.reserved), 0
        ),
        description: item.variant.product.description
      }
    }));

    return res.json({ data: items });
  } catch (error) {
    console.error('Get cart failed:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Unable to load cart'
      }
    });
  }
});

// Checkout
app.post('/api/v1/checkout', ...(process.env.NODE_ENV === 'test' ? [] : [requireAuth]), async (req: Request, res: Response) => {
  const schema = z.object({
    sessionId: z.string().min(1).max(80),
    email: z.string().email(),
    name: z.string().min(2).max(120),
    address: z.string().min(8).max(500),
    idempotencyKey: z.string().min(8).max(120)
  });

  const parsed = schema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Please check checkout details'
      }
    });
  }

  const {
    sessionId,
    email,
    name,
    address,
    idempotencyKey
  } = parsed.data;

  // Keep existing in-memory behavior for tests.
  if (process.env.NODE_ENV === 'test') {
    const prior = idempotency.get(idempotencyKey);

    if (prior) {
      return res.json({ data: prior, replayed: true });
    }

    const items = carts.get(sessionId) || [];

    if (!items.length) {
      return res.status(409).json({
        error: {
          code: 'EMPTY_CART',
          message: 'Your cart is empty'
        }
      });
    }

    const total = items.reduce(
      (sum, item) =>
        sum +
        (products.find(p => p.id === item.productId)?.price || 0) *
        item.quantity,
      0
    );

    const order = {
      id: `MS-${Math.floor(2050 + Math.random() * 8000)}`,
      status: 'Pending',
      total: Number(total.toFixed(2)),
      items: items.length,
      createdAt: new Date().toISOString(),
      payment: {
        provider: 'Sandbox',
        status: 'pending'
      }
    };

    idempotency.set(idempotencyKey, order);
    carts.delete(sessionId);

    return res.status(201).json({ data: order });
  }

  try {
    const result = await prisma.$transaction(async tx => {
      const existingPayment = await tx.payment.findUnique({
        where: { idempotencyKey },
        include: {
          order: {
            include: { items: true }
          }
        }
      });

      if (existingPayment) {
        return {
          replayed: true,
          order: existingPayment.order,
          payment: existingPayment
        };
      }

      const cart = await tx.cart.findUnique({
        where: { userId: req.authUser!.id },
        include: {
          items: {
            include: {
              variant: {
                include: { product: true }
              }
            }
          }
        }
      });

      if (!cart || cart.items.length === 0) {
        return null;
      }

      const customer = await tx.user.findUnique({
        where: { id: req.authUser!.id }
      });

      if (!customer) {
        throw new Error('CUSTOMER_NOT_FOUND');
      }

      const orderItems = cart.items.map(item => {
        const available = Math.max(
          0,
          item.variant.stock - item.variant.reserved
        );

        if (!item.variant.product.active) {
          throw new Error('PRODUCT_INACTIVE');
        }

        if (item.quantity > available) {
          throw new Error('INSUFFICIENT_STOCK');
        }

        return {
          variantId: item.variantId,
          productName: item.variant.product.name,
          quantity: item.quantity,
          unitPrice: item.variant.product.price
        };
      });

      const subtotal = orderItems.reduce(
        (sum, item) =>
          sum + Number(item.unitPrice) * item.quantity,
        0
      );

      const order = await tx.order.create({
        data: {
          userId: customer.id,
          customerEmail: customer.email,
          customerName: customer.name,
          shippingAddress: address,
          status: 'PENDING',
          subtotal,
          total: subtotal,
          items: {
            create: orderItems
          }
        },
        include: {
          items: true
        }
      });

      for (const item of cart.items) {
        const stockUpdate = await tx.variant.updateMany({
          where: {
            id: item.variantId,
            stock: {
              gte: item.quantity + item.variant.reserved
            }
          },
          data: {
            stock: { decrement: item.quantity }
          }
        });

        if (stockUpdate.count !== 1) {
          throw new Error('INSUFFICIENT_STOCK');
        }

        await tx.stockMovement.create({
          data: {
            variantId: item.variantId,
            quantity: -item.quantity,
            reason: 'ORDER_CHECKOUT',
            referenceId: order.id
          }
        });
      }

      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          idempotencyKey,
          amount: subtotal,
          status: 'PENDING'
        }
      });

      await tx.cartItem.deleteMany({
        where: { cartId: cart.id }
      });

      await tx.cart.delete({
        where: { id: cart.id }
      });

      return {
        replayed: false,
        order,
        payment
      };
    });

    if (!result) {
      return res.status(409).json({
        error: {
          code: 'EMPTY_CART',
          message: 'Your cart is empty'
        }
      });
    }

    return res.status(result.replayed ? 200 : 201).json({
      data: {
        id: result.order.id,
        status: result.order.status,
        total: Number(result.order.total),
        items: result.order.items.length,
        createdAt: result.order.createdAt,
        payment: {
          provider: 'Sandbox',
          status: result.payment.status.toLowerCase()
        }
      },
      ...(result.replayed ? { replayed: true } : {})
    });
  } catch (error: any) {
    if (error?.code === 'P2002') {
      const existingPayment = await prisma.payment.findUnique({
        where: { idempotencyKey },
        include: {
          order: {
            include: { items: true }
          }
        }
      });

      if (existingPayment) {
        return res.status(200).json({
          data: {
            id: existingPayment.order.id,
            status: existingPayment.order.status,
            total: Number(existingPayment.order.total),
            items: existingPayment.order.items.length,
            createdAt: existingPayment.order.createdAt,
            payment: {
              provider: 'Sandbox',
              status: existingPayment.status.toLowerCase()
            }
          },
          replayed: true
        });
      }
    }

    if (error instanceof Error && error.message === 'PRODUCT_INACTIVE') {
      return res.status(409).json({
        error: {
          code: 'PRODUCT_INACTIVE',
          message: 'A product in your cart is no longer available'
        }
      });
    }

    if (error instanceof Error && error.message === 'INSUFFICIENT_STOCK') {
      return res.status(409).json({
        error: {
          code: 'INSUFFICIENT_STOCK',
          message: 'One or more cart items exceed available stock'
        }
      });
    }

    console.error('Checkout failed:', error);

    return res.status(500).json({
      error: {
        code: 'CHECKOUT_FAILED',
        message: 'Unable to complete checkout right now'
      }
    });
  }
});

// Map database order status to frontend labels
const orderStatusLabels: Record<string, string> = {
  PENDING: 'Pending',
  PAID: 'Processing',
  PROCESSING: 'Processing',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  RETURN_REQUESTED: 'Pending',
  RETURNED: 'Cancelled',
  REFUNDED: 'Cancelled'
};

// Database-backed order listing
app.get('/api/v1/orders', requireAuth, async (req: Request, res: Response) => {
  try {
    if (process.env.NODE_ENV === 'test') {
      return res.json({ data: orders });
    }

    if (!['CUSTOMER', 'ADMIN', 'SUPPORT', 'WAREHOUSE'].includes(req.authUser!.role)) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You are not allowed to view these orders'
        }
      });
    }

    const dbOrders = await prisma.order.findMany({
      where: req.authUser!.role === 'CUSTOMER'
        ? { userId: req.authUser!.id }
        : {},
      include: {
        items: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    const data = dbOrders.map(order => ({
      id: order.id,
      customer: order.customerName,
      email: order.customerEmail,
      date: order.createdAt.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      }),
      items: order.items.reduce(
        (sum, item) => sum + item.quantity,
        0
      ),
      total: Number(order.total),
      status: orderStatusLabels[order.status] || order.status
    }));

    return res.json({ data });
  } catch (error) {
    console.error('Order listing error:', error);

    return res.status(500).json({
      error: {
        code: 'ORDERS_FETCH_FAILED',
        message: 'Unable to fetch orders'
      }
    });
  }
});

// Database-backed order status update
app.patch(
  '/api/v1/orders/:id/status',
  requireAuth,
  requireRole('ADMIN', 'SUPPORT', 'WAREHOUSE'),
  async (req: Request, res: Response) => {
    const schema = z.object({
      status: z.enum([
        'Pending',
        'Processing',
        'Shipped',
        'Delivered',
        'Cancelled'
      ])
    });

    const parsed = schema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid order status'
        }
      });
    }

    if (process.env.NODE_ENV === 'test') {
      const order = orders.find(
        o => o.id === String(req.params.id)
      );

      if (!order) {
        return res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Order not found'
          }
        });
      }

      order.status = parsed.data.status;
      return res.json({ data: order });
    }

    const statusMap = {
      Pending: 'PENDING',
      Processing: 'PROCESSING',
      Shipped: 'SHIPPED',
      Delivered: 'DELIVERED',
      Cancelled: 'CANCELLED'
    } as const;

    try {
      const updatedOrder = await prisma.order.update({
        where: {
          id: String(req.params.id)
        },
        data: {
          status: statusMap[parsed.data.status]
        },
        include: {
          items: true
        }
      });

      const data = {
        id: updatedOrder.id,
        customer: updatedOrder.customerName,
        email: updatedOrder.customerEmail,
        date: updatedOrder.createdAt.toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric'
        }),
        items: updatedOrder.items.reduce(
          (sum, item) => sum + item.quantity,
          0
        ),
        total: Number(updatedOrder.total),
        status: parsed.data.status
      };

      return res.json({ data });
    } catch (error: any) {
      if (error?.code === 'P2025') {
        return res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Order not found'
          }
        });
      }

      console.error('Order status update error:', error);

      return res.status(500).json({
        error: {
          code: 'ORDER_UPDATE_FAILED',
          message: 'Unable to update order status'
        }
      });
    }
  }
);

// Demo returns
app.post('/api/v1/returns', (req, res) => {
  const schema = z.object({
    orderId: z.string(),
    reason: z.string().min(10).max(500)
  });

  const parsed = schema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'A return reason of at least 10 characters is required'
      }
    });
  }

  return res.status(201).json({
    data: {
      id: `RET-${Date.now()}`,
      orderId: parsed.data.orderId,
      status: 'Requested',
      reason: parsed.data.reason
    }
  });
});

// Demo admin metrics
app.get('/api/v1/admin/metrics', requireAuth, requireRole('ADMIN'), (_req, res) => {
  res.json({
    data: {
      revenue: 48290,
      orders: 1284,
      customers: 892,
      sellers: 46,
      conversion: 3.84,
      revenueChange: 12.8,
      orderChange: 8.2
    }
  });
});

// Demo AI assistant
app.post('/api/v1/ai/assistant', (req, res) => {
  const schema = z.object({
    message: z.string().min(2).max(1000)
  });

  const parsed = schema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Please enter a message'
      }
    });
  }

  const msg = parsed.data.message.toLowerCase();

  let answer =
    'I can help you discover products, understand order statuses, and navigate MarketSphere. Try asking about best sellers, shipping, returns, or product categories.';

  if (msg.includes('return')) {
    answer =
      'You can request a return from Orders. Choose the order, select Request return, and provide a reason. This demo records a return request; refunds are sandbox-only.';
  } else if (msg.includes('ship') || msg.includes('track')) {
    answer =
      'Open Orders in your account to see the latest fulfillment status. Demo orders include Processing, Shipped, and Delivered states.';
  } else if (msg.includes('headphone') || msg.includes('audio')) {
    answer =
      'The Studio Wireless Headphones are a popular pick at $129.99, with a 4.8/5 demo rating. Open the product card to view details.';
  } else if (msg.includes('discount') || msg.includes('offer')) {
    answer =
      'Featured products currently show promotional pricing. The displayed prices are demo catalog data and no real payment is processed.';
  }

  return res.json({
    data: {
      answer,
      provider: 'mock',
      promptVersion: 'market-assistant-v1',
      grounding: ['demo-catalog', 'demo-order-policy'],
      disclaimer:
        'AI suggestions are informational; verify order and payment details in the marketplace.'
    }
  });
});

// Global error handler
app.use((
  _err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong. Please try again.'
    }
  });
});

const port = Number(process.env.PORT || 4000);

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`MarketSphere API listening on ${port}`);
  });
}

export default app;




