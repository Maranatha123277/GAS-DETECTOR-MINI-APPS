# Catatan Adaptasi Laravel ke Telegram Mini App

## Sumber Laravel yang dipakai

- `resources/views/layouts/app.blade.php`
- `resources/views/dashboard.blade.php`
- `resources/views/history.blade.php`
- `resources/views/fuzzy.blade.php`
- `resources/views/docs.blade.php`
- `public/css/gas-monitoring.css`
- `database/migrations/2026_05_07_083625_create_sensor_readings_table.php`
- `app/Http/Controllers/SensorApiController.php`
- `app/Services/FuzzyTSKServis.php`

## Mapping database

Laravel asli:

```php
Schema::create('sensor_readings', function (Blueprint $table) {
    $table->id();
    $table->float('mq2');
    $table->float('mq7');
    $table->float('mq135');
    $table->float('fuzzy_score')->nullable();
    $table->string('status')->nullable();
    $table->timestamps();
});
```

Versi MySQL Mini App:

```sql
CREATE TABLE sensor_readings (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    mq2 FLOAT NOT NULL,
    mq7 FLOAT NOT NULL,
    mq135 FLOAT NOT NULL,
    fuzzy_score FLOAT NULL,
    status VARCHAR(255) NULL,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## Mapping endpoint

Endpoint asli Laravel dipertahankan:

- `POST /api/sensor-data`
- `GET /api/latest-sensor-data`

Endpoint tambahan untuk Mini App:

- `POST /api/readings`
- `GET /api/latest`
- `GET /api/history`
- `GET /api/chart`
- `GET /api/stats`

## Mapping status

- `Normal` = kondisi aman
- `Warning` = kondisi waspada
- `Bahaya` = kondisi bahaya

Alias yang diterima API:

- `AMAN` akan disimpan sebagai `Normal`
- `WASPADA` akan disimpan sebagai `Warning`
- `BAHAYA` akan disimpan sebagai `Bahaya`
