import { Router, Request, Response } from 'express';
import { authenticate, AuthRequest, requireRole } from '../middleware/authMiddleware';
import { processSingleEvent } from './ingestRoutes';
import Consumer from '../models/Consumer';

const router = Router();

let simulationInterval: NodeJS.Timeout | null = null;
let isSimulating = false;

let consumerIndex = 0;

// Helpers to simulate realistic events
const generateRandomEvent = async () => {
    const consumers = await Consumer.find({});
    if (!consumers.length) return null;

    // Rotate consumers to avoid throttling same ID repeatedly
    const consumer = consumers[consumerIndex % consumers.length];
    consumerIndex++;

    const isAnomaly = Math.random() > 0.65; // 35% chance of anomaly per user request

    return {
        consumerId: consumer._id.toString(),
        kwh: isAnomaly ? Math.random() * 5 : 500 + Math.random() * 2000, // High risk: pulse very low
        voltageR: isAnomaly ? 160 + (Math.random() * 20) : 230 + (Math.random() * 10 - 5), // <170 is suspicious
        voltageY: 230 + (Math.random() * 10 - 5),
        voltageB: 230 + (Math.random() * 10 - 5),
        currentR: isAnomaly ? 80 + Math.random() * 40 : 10 + Math.random() * 10, // High risk: current high + pulse low
        currentY: 10 + Math.random() * 10,
        currentB: 10 + Math.random() * 10,
        tamperFlags: isAnomaly && Math.random() > 0.7 ? ['MAGNET_INTERFERENCE', 'COVER_OPEN'] : [],
    };
};

router.post('/start', authenticate, requireRole(['ADMIN', 'ANALYST']), (req: AuthRequest, res: Response) => {
    if (isSimulating) {
        return res.json({ ok: false, code: 'ALREADY_RUNNING', message: 'Simulation already running' });
    }

    const speedMs = req.body.speedMs || 10000;
    isSimulating = true;

    simulationInterval = setInterval(async () => {
        try {
            const data = await generateRandomEvent();
            if (data) {
                await processSingleEvent(data, req);
            }
        } catch (err) {
            console.error('[Simulation Error]:', err);
        }
    }, Math.max(speedMs, 7000)); // Minimum 7s delay to be safe (6s cooldown + buffer)

    res.json({ ok: true, message: 'Simulation started' });
});

router.post('/stop', authenticate, requireRole(['ADMIN', 'ANALYST']), (req: AuthRequest, res: Response) => {
    if (simulationInterval) {
        clearInterval(simulationInterval);
        simulationInterval = null;
    }
    isSimulating = false;
    res.json({ ok: true, message: 'Simulation stopped' });
});

router.post('/single-strike', authenticate, requireRole(['ADMIN', 'ANALYST']), async (req: AuthRequest, res: Response) => {
    try {
        const data = await generateRandomEvent();
        if (data) {
            // Force serious anomaly for single strike
            data.tamperFlags = ['MAGNET_INTERFERENCE', 'METER_BYPASS'];
            data.voltageR = 160;
            data.currentR = 95;
            data.kwh = 2.5;

            const result = await processSingleEvent(data, req);

            if (result.throttled) {
                return res.status(429).json({
                    ok: false,
                    code: 'THROTTLED',
                    message: 'Throttled. Please wait 5 seconds.'
                });
            }

            return res.status(201).json({
                ok: true,
                message: 'Strike delivered',
                ...result
            });
        }
        res.status(404).json({ ok: false, code: 'NOT_FOUND', message: 'No consumers found' });
    } catch (err) {
        console.error('[Single Strike Error]:', err);
        res.status(500).json({ ok: false, code: 'SERVER_ERROR', message: 'Error in single strike' });
    }
});

export default router;
