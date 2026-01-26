import { Router } from 'express';
const router = Router();

router.get('/scan', (req, res) => {
    const token = req.query.token;
    console.log(token);
    if (token === 'admin') {
        res.json({ status: "authorized", clearance: "high" });
    } else {
        res.status(401).json({ status: "unauthorized" });
    }
});

export default router;