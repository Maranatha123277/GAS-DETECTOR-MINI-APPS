CREATE DATABASE IF NOT EXISTS gas_monitoring
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gas_monitoring;

-- Struktur ini mengikuti migration Laravel asli:
-- database/migrations/2026_05_07_083625_create_sensor_readings_table.php
CREATE TABLE IF NOT EXISTS sensor_readings (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    mq2 FLOAT NOT NULL,
    mq7 FLOAT NOT NULL,
    mq135 FLOAT NOT NULL,
    fuzzy_score FLOAT NULL,
    status VARCHAR(255) NULL,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_sensor_readings_created_at (created_at),
    INDEX idx_sensor_readings_status (status)
);

-- Data contoh untuk pengujian awal. Hapus bagian INSERT ini jika tidak diperlukan.
INSERT INTO sensor_readings (mq2, mq7, mq135, fuzzy_score, status, created_at, updated_at) VALUES
(180, 80, 300, 0.20, 'Normal', NOW() - INTERVAL 25 MINUTE, NOW() - INTERVAL 25 MINUTE),
(240, 100, 360, 0.20, 'Normal', NOW() - INTERVAL 20 MINUTE, NOW() - INTERVAL 20 MINUTE),
(310, 130, 410, 0.35, 'Warning', NOW() - INTERVAL 15 MINUTE, NOW() - INTERVAL 15 MINUTE),
(430, 210, 520, 0.50, 'Warning', NOW() - INTERVAL 10 MINUTE, NOW() - INTERVAL 10 MINUTE),
(780, 580, 790, 0.90, 'Bahaya', NOW() - INTERVAL 5 MINUTE, NOW() - INTERVAL 5 MINUTE);
