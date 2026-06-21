function leftShoulder(x, a, b) {
    if (x <= a) return 1;
    if (x >= b) return 0;
    return (b - x) / (b - a);
}

function triangle(x, a, b, c) {
    if (x <= a || x >= c) return 0;
    if (x === b) return 1;
    if (x < b) return (x - a) / (b - a);
    return (c - x) / (c - b);
}

function rightShoulder(x, a, b) {
    if (x <= a) return 0;
    if (x >= b) return 1;
    return (x - a) / (b - a);
}

function membershipSet(value, lowLimit, middle, highLimit) {
    return {
        low: leftShoulder(value, lowLimit, middle),
        medium: triangle(value, lowLimit, middle, highLimit),
        high: rightShoulder(value, middle, highLimit),
    };
}

function getStatus(score) {
    if (score <= 0.33) return 'Normal';
    if (score <= 0.66) return 'Warning';
    return 'Bahaya';
}

function calculateFuzzyTsk(mq2, mq7, mq135) {
    // Nilai membership dan aturan ini diadaptasi dari app/Services/FuzzyTSKServis.php pada project Laravel user.
    const mq2Level = membershipSet(mq2, 150, 450, 800);
    const mq7Level = membershipSet(mq7, 100, 350, 600);
    const mq135Level = membershipSet(mq135, 150, 475, 800);

    const rules = [
        { mq2: 'low', mq7: 'low', mq135: 'low', z: 0.20 },
        { mq2: 'medium', mq7: 'low', mq135: 'medium', z: 0.50 },
        { mq2: 'high', mq7: 'medium', mq135: 'high', z: 0.75 },
        { mq2: 'high', mq7: 'high', mq135: 'high', z: 0.90 },
    ];

    let totalWeight = 0;
    let totalWeightedOutput = 0;

    for (const rule of rules) {
        const weight = Math.min(
            mq2Level[rule.mq2],
            mq7Level[rule.mq7],
            mq135Level[rule.mq135]
        );

        totalWeight += weight;
        totalWeightedOutput += weight * rule.z;
    }

    const score = totalWeight > 0 ? totalWeightedOutput / totalWeight : 0.20;
    const roundedScore = Number(score.toFixed(2));

    return {
        score: roundedScore,
        status: getStatus(roundedScore),
        memberships: {
            mq2: mq2Level,
            mq7: mq7Level,
            mq135: mq135Level,
        },
    };
}

module.exports = {
    calculateFuzzyTsk,
};
