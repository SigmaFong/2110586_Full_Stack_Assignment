import { Router } from 'express';
const router = Router();

router.get('/fetch-proxy', async (req, res) => {
    try {
        // Public API
        const response = await fetch('https://pokeapi.co/api/v2/pokemon/pika');
        
        if (!response.ok) {
            throw new Error('Failed to fetch from Public API');
        }

        const rawData = await response.json();

        const transformedData = {
            ชื่อโปเกมอน: rawData.name,
            รหัสประจำตัว: rawData.id,
            น้ำหนัก_กิโลกรัม: rawData.weight / 10, 
            ความสามารถ: rawData.abilities.map(a => a.ability.name),
            รูปภาพ: rawData.sprites.front_default
        };

        res.set('X-Powered-By-Student-ID', '6633247021');

        res.json(transformedData);

    } catch (error) {
        console.error(error);
        res.status(502).json({
            status: "error",
            message: "Bad Gateway - ไม่สามารถดึงข้อมูลจาก API ต้นทางได้"
        });
    }
});

export default router;