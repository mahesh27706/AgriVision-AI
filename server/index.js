import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';

import chatRoutes from './routes/chat.js';
import cropRoutes from './routes/crops.js';
import diseaseRoutes from './routes/disease.js';
import marketRoutes from './routes/market.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'AgriVision AI API' });
});

app.use('/api/crops', cropRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/market', marketRoutes);
app.use('/api/disease', diseaseRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(port, () => {
  console.log(`AgriVision AI server running on http://localhost:${port}`);
});
