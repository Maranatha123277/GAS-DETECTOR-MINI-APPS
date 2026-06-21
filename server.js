require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');

const readingRoutes = require('./src/routes/readingRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'public')));
app.use('/api', readingRoutes);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route tidak ditemukan.',
    });
});

app.use((error, req, res, next) => {
    console.error('Unhandled server error:', error);

    res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan server.',
    });
});

app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});
