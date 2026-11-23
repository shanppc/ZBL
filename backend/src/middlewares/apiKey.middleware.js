const crypto = require("node:crypto");

function apiKeyAuth(req, res, next) {
    const expectedApiKey = process.env.ZBL_INTERNAL_API_KEY;

    // revert if server configuration is missing
    if (!expectedApiKey) {
        console.error("ZBL_INTERNAL_API_KEY is not configured");

        return res.status(500).json({
            success: false,
            message: "Internal server configuration error"
        });
    }

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Missing or invalid authorization header"
        });
    }

    const providedApiKey = authHeader.slice(7);

    const expectedBuffer = Buffer.from(expectedApiKey);
    const providedBuffer = Buffer.from(providedApiKey);

    // timingSafeEqual requires buffers of equal length
    if (
        expectedBuffer.length !== providedBuffer.length ||
        !crypto.timingSafeEqual(expectedBuffer, providedBuffer)
    ) {
        return res.status(401).json({
            success: false,
            message: "Invalid API key"
        });
    }

    next();
}

module.exports = { apiKeyAuth };
