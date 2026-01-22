import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import countriesRouter from './routes/countries.js';
import usersRouter from './routes/users.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authenticateToken } from './middleware/auth.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ 
  origin: process.env.FRONTEND_URL || 'http://localhost:3000', 
  credentials: true,
}));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

app.use('/api/meli-countries', countriesRouter);

app.use('/api/meli-users', authenticateToken, usersRouter);

app.post('/api/captcha/verify', (req, res) => {
  const { token } = req.body;
  
  if (!token) {
    return res.status(400).json({ valid: false, error: 'Token required' });
  }

  const isValid = token.startsWith('captcha-token-');
  
  setTimeout(() => {
    res.json({ 
      valid: isValid,
      token: isValid ? token : undefined 
    });
  }, 500);
});

app.post('/api/orders/confirm', authenticateToken, async (req, res) => {
  try {
    const { captchaToken } = req.body;
    const userId = req.userId; // ✅ Obtener del middleware

    if (!captchaToken) {
      return res.status(400).json({ error: 'Captcha token required' });
    }

    const captchaValid = captchaToken.startsWith('captcha-token-');
    
    if (!captchaValid) {
      return res.status(401).json({ error: 'Invalid captcha token' });
    }

    const orderData = {
      orderId: 'ORD-2026-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
      orderNumber: '#ML' + Math.floor(Math.random() * 1000000),
      status: 'confirmed',
      user: { 
        fullName: 'Juan Pérez',
        userId
      },
      shipping: {
        address: 'Av. Corrientes 1234, Buenos Aires',
        country: 'Argentina',
      },
      items: [
        { id: '1', name: 'iPhone 15 Pro Max 256GB', quantity: 1, price: 1299.99 },
        { id: '2', name: 'Funda de silicona Apple', quantity: 1, price: 49.99 },
      ],
      total: 1349.98,
      estimatedDelivery: '25-29 Enero 2026',
      trackingNumber: 'ML' + Math.floor(Math.random() * 10000000000),
    };

    await new Promise(resolve => setTimeout(resolve, 800));

    res.json(orderData);
  } catch (error) {
    console.error('Error confirming order:', error);
    res.status(500).json({ error: 'Failed to confirm order' });
  }
});

app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
  });
});

app.use(errorHandler);
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 API Base: http://localhost:${PORT}/api`);
  console.log(`🔑 Token authentication enabled`);
});

export default app;