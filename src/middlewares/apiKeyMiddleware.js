function apiKeyMiddleware(req, res, next) {
    const expectedKey = process.env.ESP32_API_KEY;

    // Saat ESP32_API_KEY dikosongkan di .env, validasi dilewati untuk mode demo lokal.
    if (!expectedKey) {
        return next();
    }

    const providedKey = req.headers['x-api-key'];

    if (providedKey !== expectedKey) {
        return res.status(401).json({
            success: false,
            message: 'API key tidak valid.',
        });
    }

    next();
}

module.exports = apiKeyMiddleware;
