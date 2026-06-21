const express = require('express');
const router = express.Router();

const apiKeyMiddleware = require('../middlewares/apiKeyMiddleware');
const {
    storeSensorData,
    getLatestSensorData,
    getHistory,
    getChartData,
    getStats,
} = require('../controllers/readingController');

// Endpoint asli dari project Laravel dipertahankan.
router.post('/sensor-data', apiKeyMiddleware, storeSensorData);
router.get('/latest-sensor-data', getLatestSensorData);

// Alias supaya kode ESP32 versi sebelumnya tetap aman.
router.post('/readings', apiKeyMiddleware, storeSensorData);
router.get('/latest', getLatestSensorData);

// Endpoint tambahan untuk Mini App.
router.get('/history', getHistory);
router.get('/chart', getChartData);
router.get('/stats', getStats);

module.exports = router;
