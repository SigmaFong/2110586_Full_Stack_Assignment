const ipCache = new Map();

const RATE_LIMIT = 5;    
const WINDOW_TIME = 10000;

export const rateLimiter = (req, res, next) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const currentTime = Date.now();

    if (!ipCache.has(ip)) {
        ipCache.set(ip, { count: 1, startTime: currentTime });
        return next();
    }

    const userData = ipCache.get(ip);

    // Reset Logic
    if (currentTime - userData.startTime > WINDOW_TIME) {
        userData.count = 1;
        userData.startTime = currentTime;
        return next();
    }

    userData.count++;

    if (userData.count > RATE_LIMIT) {
        return res.status(429).json({
            status: "error",
            ip: ip,
            message: "Too Many Requests - Circuit Break Activated",
            retryAfter: `${Math.ceil((userData.startTime + WINDOW_TIME - currentTime) / 1000)}s`
        });
    }

    next();
};