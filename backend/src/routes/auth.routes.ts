import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/db';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkeyfordevelopmentonly';

// 1. Qeydiyyat
router.post('/register', async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ message: 'Bütün xanaları doldurun' });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Bu email artıq qeydiyyatdan keçib' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Sistemdə heç bir istifadəçi yoxdursa, ilk istifadəçini ADMIN edək
    const userCount = await prisma.user.count();
    const role = userCount === 0 ? 'admin' : 'customer';

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role,
      },
    });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, {
      expiresIn: '24h',
    });

    return res.status(201).json({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      message: role === 'admin' ? 'Qeydiyyat uğurludur (İlk istifadəçi - Admin)' : 'Qeydiyyat uğurludur',
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server xətası yarandı' });
  }
});

// 2. Giriş
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email və şifrə daxil edin' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: 'Email və ya şifrə yanlışdır' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Email və ya şifrə yanlışdır' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, {
      expiresIn: '24h',
    });

    return res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server xətası yarandı' });
  }
});

// 3. Profil
router.get('/profile', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user?.id },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });

    if (!user) {
      return res.status(404).json({ message: 'İstifadəçi tapılmadı' });
    }

    return res.json(user);
  } catch (error) {
    return res.status(500).json({ message: 'Server xətası yarandı' });
  }
});

export default router;
