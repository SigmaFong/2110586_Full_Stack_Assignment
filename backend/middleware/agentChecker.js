export const agentChecker = (req, res, next) => {
    const userAgent = req.headers['user-agent'] || "";
    const isAllowed = userAgent.includes('PostmanRuntime') || userAgent.includes('insomnia');
    
    if (!isAllowed) {
        return res.status(403).json({
            error: "Access Denied",
            message: "Only Postman or Insomnia can access the mystery vault."
        });
    }
    next();
};