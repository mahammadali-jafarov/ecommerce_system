import { Router, Response } from 'express';
import prisma from '../config/db';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// 1. Sifariş yaratmaq (Checkout)
router.post('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  const { items } = req.body; // Array of { productId: number, quantity: number }

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Səbət boşdur' });
  }

  try {
    // Prisma Tranzaksiyası vasitəsilə sifarişin yaradılması və stokun azaldılması
    const result = await prisma.$transaction(async (tx) => {
      let totalAmount = 0;
      const orderItemsData = [];

      for (const item of items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product) {
          throw new Error(`Məhsul tapılmadı: ID ${item.productId}`);
        }

        if (product.stock < item.quantity) {
          throw new Error(`Kifayət qədər stok yoxdur: ${product.name} (Mövcud: ${product.stock}, Tələb olunan: ${item.quantity})`);
        }

        // Stoku azaltmaq
        await tx.product.update({
          where: { id: product.id },
          data: { stock: product.stock - item.quantity },
        });

        totalAmount += product.price * item.quantity;
        orderItemsData.push({
          productId: product.id,
          quantity: item.quantity,
          price: product.price,
        });
      }

      // Sifarişi yarat
      const order = await tx.order.create({
        data: {
          userId: req.user!.id,
          totalAmount,
          status: 'PAID', // MVP-də ödənişin dərhal olunduğunu fərz edirik
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      return order;
    });

    return res.status(201).json(result);
  } catch (error: any) {
    console.error(error);
    return res.status(400).json({ message: error.message || 'Sifariş tamamlanarkən xəta yarandı' });
  }
});

// 2. İstifadəçinin sifarişləri (və ya Admin üçün bütün sifarişlər)
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const isReadyForAll = req.user?.role === 'admin';

    const orders = await prisma.order.findMany({
      where: isReadyForAll ? {} : { userId: req.user?.id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json(orders);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Sifarişləri gətirərkən xəta yarandı' });
  }
});

export default router;
