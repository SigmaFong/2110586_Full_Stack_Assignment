import express from 'express';
import morgan from 'morgan';
import authRoutes from './routes/scan.js';
import systemRoutes from './routes/system.js';
import { rateLimiter } from './middleware/rateLimiter.js';
import taskRoutes from './routes/tasks.js';
import vaultRoutes from './routes/vault.js';
import proxyRoutes from './routes/proxy.js';

const app = express();
const PORT = 8080;

app.use(morgan('dev'));
app.use(rateLimiter);

app.use('/', authRoutes); 
app.use('/', systemRoutes);
app.use('/', taskRoutes);
app.use('/', vaultRoutes);
app.use('/', proxyRoutes);

app.listen(PORT, () => {
    console.log(`[ESM Server] Running on http://localhost:${PORT}`);
});