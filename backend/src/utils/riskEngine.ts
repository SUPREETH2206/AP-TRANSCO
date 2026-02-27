export interface IMeterEvent {
    id?: string;
    consumerId: string;
    timestamp: Date | string;
    voltage: number;
    current: number;
    powerFactor: number;
    energyKwh: number;
    tamperFlags: string[];
    isAnomalous: boolean;
    anomalyType?: string;
    anomalyScore?: number;
}

export interface RiskAnalysisResult {
    score: number;
    anomalyType: string;
    reasons: string[];
    scoreBreakdown: Record<string, number>;
    lossEstimateInr: number;
    confidence: 'LOW' | 'MED' | 'HIGH';
    baselineWindowUsed?: '180d' | '365d' | 'RECENT';
}

export const riskScoring = (
    event: Partial<IMeterEvent>,
    recentHistory: Partial<IMeterEvent>[],
    baseline180?: number,
    baseline365?: number,
    // raw values for breakdown precision
    rawInput?: {
        energyKwh?: number;
        currents?: number[];
        voltages?: number[];
    }
): RiskAnalysisResult => {
    let score = 0;
    const now = new Date();
    const reasons: string[] = [];
    const scoreBreakdown: Record<string, number> = {};
    let anomalyType = 'NORMAL';
    let baselineWindowUsed: '180d' | '365d' | 'RECENT' | undefined;

    // 1. Tamper Flags (Priority 1: +40)
    const criticalFlags = ['MAGNET', 'MAGNET_INTERFERENCE', 'BYPASS', 'METER_BYPASS', 'METER_OPEN', 'COVER_OPEN', 'NEUTRAL_DISTURBANCE'];
    if (event.tamperFlags && event.tamperFlags.length > 0) {
        const matchingFlags = event.tamperFlags.filter(f => criticalFlags.includes(f.toUpperCase()));
        if (matchingFlags.length > 0) {
            const points = 40;
            score += points;
            scoreBreakdown['tamper_flags'] = points;
            reasons.push(`Critical tamper signals detected: ${matchingFlags.join(', ')}`);
            anomalyType = 'METER_TAMPER';
        }
    }

    // 2. Pulse Mismatch (+30)
    // if amps high (>10) but pulse very low (<50)
    const avgCurrent = event.current || 0;
    const kwh = event.energyKwh || 0;
    if (avgCurrent > 10 && kwh < 50) {
        const points = 30;
        score += points;
        scoreBreakdown['pulse_amps_mismatch'] = points;
        reasons.push(`Imbalance: High load detected (${avgCurrent.toFixed(1)}A) but meter recording is near zero`);
        anomalyType = anomalyType === 'NORMAL' ? 'METER_BYPASS' : 'MULTIPLE_ANOMALIES';
    }

    // 3. Phase Current Imbalance (+25)
    if (rawInput?.currents && rawInput.currents.length === 3) {
        const maxI = Math.max(...rawInput.currents);
        const minI = Math.min(...rawInput.currents);
        if (maxI > 10 && (maxI - minI) / maxI > 0.4) {
            const points = 25;
            score += points;
            scoreBreakdown['phase_imbalance'] = points;
            reasons.push('Significant phase current imbalance (>40% deviation)');
            anomalyType = anomalyType === 'NORMAL' ? 'PHASE_IMBALANCE' : 'MULTIPLE_ANOMALIES';
        }
    }

    // 4. Voltage Standard Violation (+20)
    if (rawInput?.voltages) {
        const outOfRange = rawInput.voltages.filter(v => v < 170 || v > 270);
        if (outOfRange.length > 0) {
            const points = 20;
            score += points;
            scoreBreakdown['voltage_violation'] = points;
            reasons.push(`Voltage out of safe Indian grid bounds (170V-270V): ${outOfRange.map(v => v.toFixed(0)).join('V, ')}V`);
        }
    }

    // 5. Consumption History Anomaly (+25)
    // Baseline comparison: last 30d vs previous 180d average
    const effectiveBaseline = baseline365 || baseline180 || (recentHistory.length > 0 ? recentHistory.reduce((acc, curr) => acc + (curr.energyKwh || 0), 0) / recentHistory.length : 0);
    if (baseline365) baselineWindowUsed = '365d';
    else if (baseline180) baselineWindowUsed = '180d';
    else if (recentHistory.length > 0) baselineWindowUsed = 'RECENT';

    if (effectiveBaseline > 100) {
        const dropPercentage = ((effectiveBaseline - kwh) / effectiveBaseline) * 100;
        if (dropPercentage >= 70) {
            const points = 25;
            score += points;
            scoreBreakdown['history_drop'] = points;
            reasons.push(`Significant consumption drop (\u2193 ${dropPercentage.toFixed(0)}%) vs ${baselineWindowUsed} average baseline`);
            anomalyType = anomalyType === 'NORMAL' ? 'LOAD_DROP' : 'MULTIPLE_ANOMALIES';
        }
    }

    // 6. Night Usage Spike (+15)
    // Between 00:00 and 05:00
    const hour = now.getHours();
    if (hour >= 0 && hour <= 5 && avgCurrent > 15) {
        const points = 15;
        score += points;
        scoreBreakdown['night_spike'] = points;
        reasons.push(`Atypical high load (${avgCurrent.toFixed(1)}A) detected during off-peak night hours (${hour}:00)`);
    }

    // 7. Sudden Drop vs Recent (+20)
    if (recentHistory.length > 2) {
        const recentAvg = recentHistory.slice(0, 3).reduce((acc, h) => acc + (h.current || 0), 0) / 3;
        if (recentAvg > 8 && avgCurrent < (recentAvg * 0.2)) {
            const points = 20;
            score += points;
            scoreBreakdown['sudden_drop'] = points;
            reasons.push(`Sudden current collapse (\u2193 >80%) compared to immediate previous readings`);
            anomalyType = anomalyType === 'NORMAL' ? 'ABNORMAL_DISCONNECT' : 'MULTIPLE_ANOMALIES';
        }
    }

    score = Math.min(score, 100);

    // Dynamic Loss Estimation
    const lossEstimateInr = score > 0 ? Math.floor((score / 100) * 15000 * (reasons.length * 0.5)) : 0;

    let confidence: 'LOW' | 'MED' | 'HIGH' = 'LOW';
    if (score > 85 && (baseline365 || baseline180)) confidence = 'HIGH';
    else if (score > 60) confidence = 'MED';

    return {
        score,
        anomalyType,
        reasons,
        scoreBreakdown,
        lossEstimateInr,
        confidence,
        baselineWindowUsed
    };
};
