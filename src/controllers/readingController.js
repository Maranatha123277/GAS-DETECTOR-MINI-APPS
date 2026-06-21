const pool = require('../config/database');
const { calculateFuzzyTsk } = require('../services/fuzzyTskService');
const { sendDangerAlert } = require('../services/telegramService');

function toNumber(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
}

function normalizeStatus(status) {
    if (!status) return null;

    const text = String(status).trim().toLowerCase();

    if (['normal', 'aman', 'safe'].includes(text)) return 'Normal';
    if (['warning', 'waspada', 'alert'].includes(text)) return 'Warning';
    if (['bahaya', 'danger', 'dangerous'].includes(text)) return 'Bahaya';

    return null;
}

function mapReading(row) {
    if (!row) return null;

    return {
        id: row.id,
        mq2: row.mq2,
        mq7: row.mq7,
        mq135: row.mq135,
        fuzzy_score: row.fuzzy_score,
        status: row.status,
        created_at: row.created_at,
        updated_at: row.updated_at,
    };
}

async function storeSensorData(req, res) {
    try {
        const mq2 = toNumber(req.body.mq2);
        const mq7 = toNumber(req.body.mq7);
        const mq135 = toNumber(req.body.mq135);

        if (mq2 === null || mq7 === null || mq135 === null) {
            return res.status(400).json({
                success: false,
                message: 'Data sensor tidak lengkap. Field mq2, mq7, dan mq135 wajib numerik.',
            });
        }

        const fuzzyResult = calculateFuzzyTsk(mq2, mq7, mq135);

        // Jika ESP32 sudah mengirim fuzzy_score/status, data tetap diterima.
        // Namun default sistem mengikuti logika Fuzzy TSK asli Laravel di server.
        const fuzzyScoreFromRequest = toNumber(req.body.fuzzy_score ?? req.body.risk_score);
        const statusFromRequest = normalizeStatus(req.body.status);

        const fuzzyScore = fuzzyScoreFromRequest !== null ? Number(fuzzyScoreFromRequest.toFixed(2)) : fuzzyResult.score;
        const status = statusFromRequest || fuzzyResult.status;

        const [result] = await pool.execute(
            `INSERT INTO sensor_readings (mq2, mq7, mq135, fuzzy_score, status, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
            [mq2, mq7, mq135, fuzzyScore, status]
        );

        const reading = {
            id: result.insertId,
            mq2,
            mq7,
            mq135,
            fuzzy_score: fuzzyScore,
            status,
        };

        if (status === 'Bahaya') {
            await sendDangerAlert(reading);
        }

        return res.json({
            success: true,
            message: 'Data sensor berhasil disimpan.',
            data: reading,
        });
    } catch (error) {
        console.error('Store sensor data error:', error);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan server saat menyimpan data sensor.',
        });
    }
}

async function getLatestSensorData(req, res) {
    try {
        const [rows] = await pool.execute(
            `SELECT id, mq2, mq7, mq135, fuzzy_score, status, created_at, updated_at
             FROM sensor_readings
             ORDER BY created_at DESC, id DESC
             LIMIT 1`
        );

        return res.json({
            success: Boolean(rows.length),
            data: rows.length ? mapReading(rows[0]) : null,
            message: rows.length ? 'Data terbaru ditemukan.' : 'Belum ada data sensor.',
        });
    } catch (error) {
        console.error('Latest sensor data error:', error);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan server saat mengambil data terbaru.',
            data: null,
        });
    }
}

async function getHistory(req, res) {
    try {
        const limit = Math.min(Number(req.query.limit) || 15, 100);
        const status = normalizeStatus(req.query.status);

        let sql = `SELECT id, mq2, mq7, mq135, fuzzy_score, status, created_at, updated_at
                   FROM sensor_readings`;
        const params = [];

        if (status) {
            sql += ' WHERE status = ?';
            params.push(status);
        }

        sql += ' ORDER BY created_at DESC, id DESC LIMIT ?';
        params.push(limit);

        const [rows] = await pool.execute(sql, params);

        return res.json({
            success: true,
            data: rows.map(mapReading),
        });
    } catch (error) {
        console.error('History data error:', error);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan server saat mengambil riwayat data.',
            data: [],
        });
    }
}

async function getChartData(req, res) {
    try {
        const limit = Math.min(Number(req.query.limit) || 15, 50);

        const [rows] = await pool.execute(
            `SELECT id, mq2, mq7, mq135, fuzzy_score, status, created_at, updated_at
             FROM sensor_readings
             ORDER BY created_at DESC, id DESC
             LIMIT ?`,
            [limit]
        );

        return res.json({
            success: true,
            data: rows.reverse().map(mapReading),
        });
    } catch (error) {
        console.error('Chart data error:', error);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan server saat mengambil data grafik.',
            data: [],
        });
    }
}

async function getStats(req, res) {
    try {
        const [rows] = await pool.execute(
            `SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN status = 'Normal' THEN 1 ELSE 0 END) AS normal_count,
                SUM(CASE WHEN status = 'Warning' THEN 1 ELSE 0 END) AS warning_count,
                SUM(CASE WHEN status = 'Bahaya' THEN 1 ELSE 0 END) AS danger_count
             FROM sensor_readings`
        );

        return res.json({
            success: true,
            data: rows[0],
        });
    } catch (error) {
        console.error('Stats data error:', error);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan server saat mengambil statistik.',
            data: null,
        });
    }
}

module.exports = {
    storeSensorData,
    getLatestSensorData,
    getHistory,
    getChartData,
    getStats,
};
