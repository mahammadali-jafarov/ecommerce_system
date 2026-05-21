import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import productRoutes from './routes/product.routes';
import orderRoutes from './routes/order.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API Marşrutları
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Sağlamlıq yoxlanışı (Health Check)
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'E-commerce API is running' });
});

// Ana səhifə üçün marşrut
app.get('/', (req, res) => {
  res.send('<h1>E-commerce Backend API İşləyir</h1><p>Endpointlər /api ilə başlayır.</p>');
});

app.listen(PORT, () => {
  console.log(`Server ${PORT} portunda işə düşdü`);
});
