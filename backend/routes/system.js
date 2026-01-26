import { Router } from 'express';
const router = Router();

router.get('/health', (req, res) => {
    res.json({
        status: "ok",
        uptime: Math.floor(process.uptime()),
        memory: `${Math.floor(process.memoryUsage().rss / 1024 / 1024)} MB`,
        timestamp: new Date().toISOString()
    });
});

export default router;