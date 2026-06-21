const API = {
    latest: '/api/latest-sensor-data',
    history: '/api/history?limit=15',
    chart: '/api/chart?limit=15',
    stats: '/api/stats',
};

const dom = {
    connectionChip: document.getElementById('connectionChip'),
    heroStatus: document.getElementById('heroStatus'),
    statusIcon: document.getElementById('statusIcon'),
    statusValue: document.getElementById('statusValue'),
    fuzzyScore: document.getElementById('fuzzyScore'),
    mq2Value: document.getElementById('mq2Value'),
    mq7Value: document.getElementById('mq7Value'),
    mq135Value: document.getElementById('mq135Value'),
    lastUpdated: document.getElementById('lastUpdated'),
    alertList: document.getElementById('alertList'),
    refreshButton: document.getElementById('refreshButton'),
    historyTableBody: document.getElementById('historyTableBody'),
    normalCount: document.getElementById('normalCount'),
    warningCount: document.getElementById('warningCount'),
    dangerCount: document.getElementById('dangerCount'),
    fuzzyMq2: document.getElementById('fuzzyMq2'),
    fuzzyMq7: document.getElementById('fuzzyMq7'),
    fuzzyMq135: document.getElementById('fuzzyMq135'),
    fuzzyScoreTable: document.getElementById('fuzzyScoreTable'),
    fuzzyStatusTable: document.getElementById('fuzzyStatusTable'),
};

let sensorChart = null;
let isRefreshing = false;

function initTelegramMiniApp() {
    if (!window.Telegram || !window.Telegram.WebApp) {
        return;
    }

    const tg = window.Telegram.WebApp;
    tg.ready();
    tg.expand();

    if (typeof tg.setHeaderColor === 'function') {
        tg.setHeaderColor('#f4f6f8');
    }

    if (typeof tg.setBackgroundColor === 'function') {
        tg.setBackgroundColor('#f4f6f8');
    }
}

function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const pageSections = document.querySelectorAll('.page-section');

    navItems.forEach((item) => {
        item.addEventListener('click', () => {
            const target = item.dataset.target;

            navItems.forEach((nav) => nav.classList.remove('active'));
            pageSections.forEach((section) => section.classList.remove('active'));

            item.classList.add('active');
            document.querySelector(`[data-page="${target}"]`)?.classList.add('active');
        });
    });
}

function formatDateTime(dateString) {
    if (!dateString) return '-';

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return dateString;
    }

    return date.toLocaleString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
}

function formatTimeOnly(dateString) {
    if (!dateString) return '-';

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return dateString;
    }

    return date.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

function getStatusConfig(status) {
    const normalized = String(status || '').toLowerCase();

    if (normalized === 'normal' || normalized === 'aman') {
        return {
            label: 'Normal',
            className: 'gm-status-normal',
            icon: 'bi-check-circle-fill',
            badgeClass: 'badge-normal',
            alertClass: 'info',
            alertIcon: 'bi-check-circle-fill',
            title: 'Kondisi normal',
            message: 'Pembacaan sensor berada pada kategori aman.',
        };
    }

    if (normalized === 'warning' || normalized === 'waspada') {
        return {
            label: 'Warning',
            className: 'gm-status-warning',
            icon: 'bi-exclamation-triangle-fill',
            badgeClass: 'badge-warning',
            alertClass: 'warning',
            alertIcon: 'bi-exclamation-triangle-fill',
            title: 'Perlu waspada',
            message: 'Nilai sensor mulai meningkat. Periksa ventilasi dan sumber gas.',
        };
    }

    if (normalized === 'bahaya' || normalized === 'danger') {
        return {
            label: 'Bahaya',
            className: 'gm-status-danger',
            icon: 'bi-x-octagon-fill',
            badgeClass: 'badge-danger',
            alertClass: 'danger',
            alertIcon: 'bi-x-octagon-fill',
            title: 'Status bahaya',
            message: 'Segera periksa rumah, buka ventilasi, dan jauhkan sumber api jika aman dilakukan.',
        };
    }

    return {
        label: 'Belum Ada Data',
        className: 'gm-status-idle',
        icon: 'bi-dash-circle-fill',
        badgeClass: 'badge-idle',
        alertClass: 'info',
        alertIcon: 'bi-info-circle-fill',
        title: 'Menunggu data',
        message: 'Alert akan muncul setelah data sensor masuk dari ESP32.',
    };
}

function setConnectionStatus(isOnline) {
    if (!dom.connectionChip) return;

    dom.connectionChip.classList.toggle('offline', !isOnline);
    dom.connectionChip.lastChild.textContent = isOnline ? ' Sistem Online' : ' Server Error';
}

function updateLatestReading(reading) {
    if (!reading) {
        const config = getStatusConfig(null);
        setStatusUI(config, null);
        return;
    }

    const config = getStatusConfig(reading.status);
    setStatusUI(config, reading);

    dom.mq2Value.textContent = reading.mq2 ?? 0;
    dom.mq7Value.textContent = reading.mq7 ?? 0;
    dom.mq135Value.textContent = reading.mq135 ?? 0;
    dom.fuzzyScore.textContent = reading.fuzzy_score ?? '-';
    dom.lastUpdated.textContent = `Update terakhir: ${formatDateTime(reading.created_at)}`;

    dom.fuzzyMq2.textContent = reading.mq2 ?? '-';
    dom.fuzzyMq7.textContent = reading.mq7 ?? '-';
    dom.fuzzyMq135.textContent = reading.mq135 ?? '-';
    dom.fuzzyScoreTable.textContent = reading.fuzzy_score ?? '-';
    dom.fuzzyStatusTable.innerHTML = `<span class="status-badge ${config.badgeClass}">${config.label}</span>`;
}

function setStatusUI(config, reading) {
    dom.heroStatus.classList.remove('gm-status-normal', 'gm-status-warning', 'gm-status-danger', 'gm-status-idle');
    dom.heroStatus.classList.add(config.className);

    dom.statusIcon.className = `bi ${config.icon}`;
    dom.statusValue.textContent = config.label;
    dom.fuzzyScore.textContent = reading?.fuzzy_score ?? '-';

    dom.alertList.innerHTML = `
        <div class="gm-alert-item ${config.alertClass}">
            <i class="bi ${config.alertIcon}"></i>
            <div>
                <strong>${config.title}</strong>
                <span>${config.message}</span>
            </div>
        </div>
    `;
}

async function fetchJson(url) {
    const response = await fetch(url, {
        headers: {
            Accept: 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
}

async function loadLatest() {
    const result = await fetchJson(API.latest);
    updateLatestReading(result.data);
}

async function loadStats() {
    const result = await fetchJson(API.stats);
    const stats = result.data || {};

    dom.normalCount.textContent = stats.normal_count || 0;
    dom.warningCount.textContent = stats.warning_count || 0;
    dom.dangerCount.textContent = stats.danger_count || 0;
}

function renderHistoryRow(row) {
    const config = getStatusConfig(row.status);

    return `
        <tr>
            <td>${formatDateTime(row.created_at)}</td>
            <td>${row.mq2}</td>
            <td>${row.mq7}</td>
            <td>${row.mq135}</td>
            <td>${row.fuzzy_score ?? '-'}</td>
            <td><span class="status-badge ${config.badgeClass}">${config.label}</span></td>
        </tr>
    `;
}

async function loadHistory() {
    const result = await fetchJson(API.history);
    const rows = result.data || [];

    if (!rows.length) {
        dom.historyTableBody.innerHTML = '<tr><td colspan="6">Belum ada data sensor.</td></tr>';
        return;
    }

    dom.historyTableBody.innerHTML = rows.map(renderHistoryRow).join('');
}

function createChart(canvas, rows) {
    const ctx = canvas.getContext('2d');

    const blueGradient = ctx.createLinearGradient(0, 0, 0, 320);
    blueGradient.addColorStop(0, 'rgba(37, 99, 235, 0.25)');
    blueGradient.addColorStop(1, 'rgba(37, 99, 235, 0.02)');

    const greenGradient = ctx.createLinearGradient(0, 0, 0, 320);
    greenGradient.addColorStop(0, 'rgba(22, 163, 74, 0.22)');
    greenGradient.addColorStop(1, 'rgba(22, 163, 74, 0.02)');

    const yellowGradient = ctx.createLinearGradient(0, 0, 0, 320);
    yellowGradient.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
    yellowGradient.addColorStop(1, 'rgba(245, 158, 11, 0.02)');

    return new Chart(canvas, {
        type: 'line',
        data: {
            labels: rows.map((row) => formatTimeOnly(row.created_at)),
            datasets: [
                {
                    label: 'MQ-2',
                    data: rows.map((row) => row.mq2),
                    borderColor: '#2563eb',
                    backgroundColor: blueGradient,
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 3,
                    pointHoverRadius: 6,
                },
                {
                    label: 'MQ-7',
                    data: rows.map((row) => row.mq7),
                    borderColor: '#16a34a',
                    backgroundColor: greenGradient,
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 3,
                    pointHoverRadius: 6,
                },
                {
                    label: 'MQ-135',
                    data: rows.map((row) => row.mq135),
                    borderColor: '#f59e0b',
                    backgroundColor: yellowGradient,
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 3,
                    pointHoverRadius: 6,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        boxWidth: 8,
                        font: { weight: 'bold' },
                    },
                },
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'ADC',
                    },
                    grid: { color: '#eef2f7' },
                },
                x: {
                    grid: { display: false },
                },
            },
        },
    });
}

function updateChart(rows) {
    const canvas = document.getElementById('sensorChart');

    if (!canvas) return;

    if (!sensorChart) {
        sensorChart = createChart(canvas, rows);
        return;
    }

    sensorChart.data.labels = rows.map((row) => formatTimeOnly(row.created_at));
    sensorChart.data.datasets[0].data = rows.map((row) => row.mq2);
    sensorChart.data.datasets[1].data = rows.map((row) => row.mq7);
    sensorChart.data.datasets[2].data = rows.map((row) => row.mq135);
    sensorChart.update();
}

async function loadChart() {
    const result = await fetchJson(API.chart);
    updateChart(result.data || []);
}

async function refreshAllData() {
    if (isRefreshing) return;

    isRefreshing = true;

    if (dom.refreshButton) {
        dom.refreshButton.disabled = true;
        dom.refreshButton.innerHTML = '<i class="bi bi-arrow-repeat"></i> Memuat...';
    }

    try {
        await Promise.all([
            loadLatest(),
            loadStats(),
            loadHistory(),
            loadChart(),
        ]);

        setConnectionStatus(true);
    } catch (error) {
        console.error(error);
        setConnectionStatus(false);
    } finally {
        isRefreshing = false;

        if (dom.refreshButton) {
            dom.refreshButton.disabled = false;
            dom.refreshButton.innerHTML = '<i class="bi bi-arrow-clockwise"></i> Refresh Data';
        }
    }
}

initTelegramMiniApp();
initNavigation();
refreshAllData();

if (dom.refreshButton) {
    dom.refreshButton.addEventListener('click', refreshAllData);
}

setInterval(refreshAllData, 5000);
