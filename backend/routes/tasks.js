import { Router } from 'express';
const router = Router();

router.get('/heavy-task', (req, res) => {
    const waitTime = Math.floor(Math.random() * 3000) + 1000;
    
    setTimeout(() => {
        res.json({
            status: "completed",
            ip:req.ip,
            processingTime: `${waitTime}ms`,
            message: "Server handled this request successfully"
        });
    }, waitTime);
});

export default router;