let lastAlertTime = 0;

function getCooldownMs() {
    const fallback = 60 * 1000;
    const parsed = Number(process.env.ALERT_COOLDOWN_MS);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

async function sendDangerAlert(reading) {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    const miniAppUrl = process.env.MINI_APP_URL;

    if (!token || !chatId) {
        console.log('Telegram tidak dikirim: TELEGRAM_BOT_TOKEN atau TELEGRAM_CHAT_ID belum diisi.');
        return;
    }

    const now = Date.now();
    const cooldownMs = getCooldownMs();

    if (now - lastAlertTime < cooldownMs) {
        return;
    }

    lastAlertTime = now;

    const message =
`⚠️ PERINGATAN BAHAYA GAS

Status: ${reading.status}
Skor Fuzzy TSK: ${reading.fuzzy_score}

MQ-2: ${reading.mq2}
MQ-7: ${reading.mq7}
MQ-135: ${reading.mq135}

Segera periksa rumah.
Matikan sumber api jika aman.
Buka ventilasi.
Pantau kondisi terbaru melalui Mini App.`;

    const payload = {
        chat_id: chatId,
        text: message,
    };

    if (miniAppUrl) {
        payload.reply_markup = {
            inline_keyboard: [
                [
                    {
                        text: 'Buka Monitoring Gas',
                        web_app: { url: miniAppUrl },
                    },
                ],
            ],
        };
    }

    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!result.ok) {
        console.log('Gagal mengirim pesan Telegram:', result);
    }
}

module.exports = {
    sendDangerAlert,
};
