README - GAS TELEGRAM MINI APP ADAPTED

Project ini dibuat dari adaptasi project Laravel yang Anda upload:
iot-gas-detectorCOPY.zip

Yang diadaptasi:
1. Tampilan dashboard Berry-style dari public/css/gas-monitoring.css.
2. Struktur halaman dashboard, fuzzy, history, dan docs dari resources/views.
3. Database asli Laravel: tabel sensor_readings.
4. Endpoint asli Laravel:
   - POST /api/sensor-data
   - GET  /api/latest-sensor-data
5. Logika Fuzzy TSK dari app/Services/FuzzyTSKServis.php.

Struktur project:
- public/index.html
- public/assets/css/app.css
- public/assets/js/app.js
- src/config/database.js
- src/controllers/readingController.js
- src/middlewares/apiKeyMiddleware.js
- src/routes/readingRoutes.js
- src/services/fuzzyTskService.js
- src/services/telegramService.js
- server.js
- database.sql
- package.json
- .env.example

CARA PASANG DI LAPTOP ANDA

1. Extract isi ZIP ini ke folder:
   D:\WEBSITE GAS MINI APPS

2. Buka terminal PowerShell:
   cd "D:\WEBSITE GAS MINI APPS"

3. Install dependency:
   npm install

4. Buat database MySQL:
   - Buka XAMPP Control Panel
   - Start Apache dan MySQL
   - Buka phpMyAdmin
   - Import file database.sql

   Atau lewat terminal:
   mysql -u root -p < database.sql

5. Atur file .env:
   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=gas_monitoring
   ESP32_API_KEY=gas_secret_123

6. Jalankan server:
   npm start

7. Buka browser:
   http://localhost:3000

TES API MANUAL DENGAN POWERSHELL

Invoke-RestMethod `
  -Uri "http://localhost:3000/api/sensor-data" `
  -Method POST `
  -Headers @{ "Content-Type" = "application/json"; "X-API-KEY" = "gas_secret_123" } `
  -Body '{
    "mq2": 430,
    "mq7": 210,
    "mq135": 520
  }'

Endpoint GET:
http://localhost:3000/api/latest-sensor-data
http://localhost:3000/api/history
http://localhost:3000/api/chart
http://localhost:3000/api/stats

CATATAN UNTUK ESP32

ESP32 bisa kirim cukup 3 field:
{
  "mq2": 430,
  "mq7": 210,
  "mq135": 520
}

Server akan menghitung fuzzy_score dan status memakai logika Fuzzy TSK dari project Laravel asli.

Kalau ESP32 Anda sudah menghitung sendiri fuzzy_score/status, field ini juga diterima:
{
  "mq2": 430,
  "mq7": 210,
  "mq135": 520,
  "fuzzy_score": 0.50,
  "status": "Warning"
}

Status yang diterima:
- Normal / Aman
- Warning / Waspada
- Bahaya / Danger

TELEGRAM MINI APP

Untuk menjalankan sebagai Telegram Mini App:
1. Jalankan server lokal:
   npm start

2. Expose dengan ngrok:
   ngrok http 3000

3. Copy URL HTTPS ngrok, misalnya:
   https://xxxx.ngrok-free.app

4. Isi .env:
   MINI_APP_URL=https://xxxx.ngrok-free.app

5. Di Telegram, buka @BotFather:
   /mybots
   pilih bot
   Bot Settings
   Menu Button
   Configure Menu Button

6. Isi:
   Text: Monitoring Gas
   URL : https://xxxx.ngrok-free.app

Jika TELEGRAM_BOT_TOKEN dan TELEGRAM_CHAT_ID diisi, server akan mengirim notifikasi otomatis saat status Bahaya.

PENTING
- Database asli Laravel yang diupload kosong, jadi saya buatkan data contoh di database.sql supaya dashboard langsung terlihat saat dites.
- Jika tidak ingin data contoh, hapus bagian INSERT INTO sensor_readings pada database.sql.
- Untuk tugas akhir, sebutkan bahwa Mini App ini adalah adaptasi dari dashboard web Laravel ke antarmuka Telegram berbasis HTML/CSS/JS dan Node.js Express API.
