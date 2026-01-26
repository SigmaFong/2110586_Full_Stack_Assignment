import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { agentChecker } from '../middleware/agentChecker.js';

const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

router.get('/stream-file/:filename', agentChecker, (req, res) => {
    const fileName = req.params.filename;
    const filePath = path.join(__dirname, '../vault', fileName);

    if (!fs.existsSync(filePath)) {
        return res.status(404).json({
            status: "error",
            message: "File not found in the vault"
        });
    }

    const fileStream = fs.createReadStream(filePath);

    fileStream.pipe(res);

    fileStream.on('error', (err) => {
        console.error("Streaming error:", err);
        if (!res.headersSent) {
            res.status(500).send("Error during file transfer");
        }
    });
});

export default router;