import { Router, Response } from 'express';
import prisma from '../config/db';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// 1. Bütün məhsulların siyahısı (və kateqoriya filtri)
router.get('/', async (req, res) => {
  const { category } = req.query;

  try {
    const products = await prisma.product.findMany({
      where: category ? { category: String(category) } : {},
      orderBy: { createdAt: 'desc' },
    });
    return res.json(products);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Məhsulları gətirərkən xəta yarandı' });
  }
});

// 2. Tək bir məhsulun detalları
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ message: 'Məhsul ID-si düzgün deyil' });
  }

  try {
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return res.status(404).json({ message: 'Məhsul tapılmadı' });
    }
    return res.json(product);
  } catch (error) {
    return res.status(500).json({ message: 'Məhsulu gətirərkən xəta yarandı' });
  }
});

// 3. Məhsul əlavə etmək (Yalnız Admin)
router.post('/', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  const { name, description, price, imageUrl, category, stock } = req.body;

  if (!name || !price || !category || stock === undefined) {
    return res.status(400).json({ message: 'Vacib xanaları doldurun' });
  }

  try {
    const product = await prisma.product.create({
      data: {
        name,
        description: description || '',
        price: parseFloat(price),
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
        category,
        stock: parseInt(stock),
      },
    });
    return res.status(201).json(product);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Məhsul yaradılarkən xəta yarandı' });
  }
});

// 4. Məhsulu yeniləmək (Yalnız Admin)
router.put('/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id);
  const { name, description, price, imageUrl, category, stock } = req.body;

  if (isNaN(id)) {
    return res.status(400).json({ message: 'Məhsul ID-si düzgün deyil' });
  }

  try {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: 'Məhsul tapılmadı' });
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        name: name !== undefined ? name : existing.name,
        description: description !== undefined ? description : existing.description,
        price: price !== undefined ? parseFloat(price) : existing.price,
        imageUrl: imageUrl !== undefined ? imageUrl : existing.imageUrl,
        category: category !== undefined ? category : existing.category,
        stock: stock !== undefined ? parseInt(stock) : existing.stock,
      },
    });

    return res.json(updatedProduct);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Məhsul yenilənərkən xəta yarandı' });
  }
});

// 5. Məhsulu silmək (Yalnız Admin)
router.delete('/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ message: 'Məhsul ID-si düzgün deyil' });
  }

  try {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: 'Məhsul tapılmadı' });
    }

    await prisma.product.delete({ where: { id } });
    return res.json({ message: 'Məhsul uğurla silindi' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Məhsul silinərkən xəta yarandı' });
  }
});

export default router;
