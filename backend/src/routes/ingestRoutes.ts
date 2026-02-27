import { Router, Response } from 'express';
import User from '../models/User';
import Consumer from '../models/Consumer';
import Case from '../models/Case';
import MeterEvent from '../models/MeterEvent';
import AccessLog from '../models/AccessLog';
import { io } from '../index';
import { riskScoring } from '../utils/riskEngine';
import { authenticate, AuthRequest, requireRole } from '../middleware/authMiddleware';
import rateLimit from 'express-rate-limit';
import { z, ZodError } from 'zod';
import mongoose from 'mongoose';

const router = Router();

const ingestLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 100,
    message: { message: 'Too many ingestion requests, please try again later.' }
});

const meterEventSchema = z.object({
    consumerId: z.string().min(1, "Consumer ID is required"),
    kwh: z.number().min(0, "kWh must be positive"),
    voltageR: z.number(),
    voltageY: z.number(),
    voltageB: z.number(),
    currentR: z.number(),
    currentY: z.number(),
    currentB: z.number(),
    tamperFlags: z.array(z.string()).optional()
});

const generateCaseId = async (): Promise<string> => {
    const lastCase = await Case.findOne({}).sort({ createdAt: -1 });
    if (!lastCase || !lastCase.caseNumber.startsWith('APC-')) {
        return 'APC-0001';
    }
    const lastNum = parseInt(lastCase.caseNumber.split('-')[1], 10);
    return `APC-${(lastNum + 1).toString().padStart(4, '0')}`;
};

export const getSeverity = (score: number) => {
    if (score >= 86) return 'CRITICAL';
    if (score >= 70) return 'HIGH';
    if (score >= 41) return 'MEDIUM';
    return 'LOW';
};

export const processSingleEvent = async (data: any, req: any) => {
    const { consumerId, kwh, voltageR, voltageY, voltageB, currentR, currentY, currentB, tamperFlags } = data;

    const lastEvent = await MeterEvent.findOne({ consumerId }).sort({ timestamp: -1 });
    if (lastEvent && (new Date().getTime() - new Date(lastEvent.timestamp).getTime()) < 5000) {
        return { throttled: true, score: 0 };
    }

    const recentHistory = await MeterEvent.find({ consumerId }).sort({ timestamp: -1 }).limit(10);

    const now = new Date();
    const date180 = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
    const date365 = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);

    const [agg180, agg365] = await Promise.all([
        MeterEvent.aggregate([
            { $match: { consumerId: new mongoose.Types.ObjectId(consumerId), timestamp: { $gte: date180 } } },
            { $group: { _id: null, avgKwh: { $avg: "$energyKwh" } } }
        ]),
        MeterEvent.aggregate([
            { $match: { consumerId: new mongoose.Types.ObjectId(consumerId), timestamp: { $gte: date365 } } },
            { $group: { _id: null, avgKwh: { $avg: "$energyKwh" } } }
        ])
    ]);

    const event = await MeterEvent.create({
        consumerId,
        timestamp: new Date(),
        energyKwh: kwh,
        voltage: (voltageR + voltageY + voltageB) / 3,
        current: (currentR + currentY + currentB) / 3,
        powerFactor: 0.95,
        tamperFlags: tamperFlags || [],
    });

    const { score, anomalyType, reasons, lossEstimateInr, confidence, baselineWindowUsed, scoreBreakdown } = riskScoring(
        event.toObject() as any,
        recentHistory.map(h => h.toObject() as any),
        agg180[0]?.avgKwh || undefined,
        agg365[0]?.avgKwh || undefined,
        {
            energyKwh: kwh,
            currents: [currentR, currentY, currentB],
            voltages: [voltageR, voltageY, voltageB]
        }
    );
    const severity = getSeverity(score);

    await Consumer.findByIdAndUpdate(consumerId, { riskScore: score });

    if (score >= 70) {
        let activeCase = await Case.findOne({
            consumerId,
            status: { $in: ['OPEN', 'UNDER_REVIEW', 'FIELD_ASSIGNED'] }
        });

        if (activeCase) {
            const newTimeline = Array.isArray(activeCase.timeline) ? [...activeCase.timeline] : [];
            newTimeline.push({
                status: activeCase.status,
                note: `Additional telemetry received. Score: ${score}, Anomaly: ${anomalyType}`,
                timestamp: new Date().toISOString(),
                updatedBy: req.user?.id
            });

            activeCase.score = Math.max(activeCase.score || 0, score);
            activeCase.severity = getSeverity(activeCase.score) as any;
            activeCase.anomalyType = anomalyType;
            activeCase.reasons = Array.from(new Set([...activeCase.reasons, ...reasons]));
            activeCase.estimatedLossINR = Math.max(activeCase.estimatedLossINR || 0, lossEstimateInr);
            activeCase.timeline = newTimeline;

            await activeCase.save();

            if (req.user) {
                await AccessLog.create({
                    userId: req.user.id,
                    action: 'UPDATE',
                    resource: `Case ${activeCase.caseNumber}`,
                    ipAddress: req.ip,
                    userAgent: req.get ? req.get('user-agent') : 'Simulation',
                    status: 'SUCCESS'
                });
            }

            const consumerData = await Consumer.findById(consumerId).select('name consumerNumber address coordinates');
            io.emit('case:updated', {
                caseNo: activeCase.caseNumber, score: activeCase.score, severity: activeCase.severity, anomalyType: activeCase.anomalyType, consumer: consumerData, reasons: activeCase.reasons
            });

            return { event, alert: activeCase, score, severity, updated: true };
        }

        const caseNo = await generateCaseId();
        const newCase = await Case.create({
            caseNumber: caseNo,
            consumerId,
            score,
            severity: severity as any,
            anomalyType,
            reasons,
            estimatedLossINR: lossEstimateInr,
            status: 'OPEN',
            description: `Auto-generated case for ${anomalyType}`,
            timeline: [{ status: 'OPEN', note: 'System auto-generated case based on high threat anomaly.', timestamp: new Date().toISOString(), updatedBy: req.user?.id }]
        });

        if (req.user) {
            await AccessLog.create({
                userId: req.user.id,
                action: 'CREATE',
                resource: `Case ${newCase.caseNumber}`,
                ipAddress: req.ip,
                userAgent: req.get ? req.get('user-agent') : 'Simulation',
                status: 'SUCCESS'
            });
        }

        const consumerData = await Consumer.findById(consumerId).select('name consumerNumber address coordinates');
        io.emit('case:new', {
            caseNo: newCase.caseNumber,
            score: newCase.score,
            severity: newCase.severity,
            anomalyType: newCase.anomalyType,
            consumer: consumerData,
            reasons: newCase.reasons
        });

        return { event, alert: newCase, score, severity };
    }
    return { event, score, severity };
};

const handleIngestRequest = async (req: AuthRequest, res: Response, isDemo: boolean = false) => {
    try {
        let payload = req.body;

        if (isDemo) {
            const consumer = await Consumer.findOne();
            if (!consumer) {
                return res.status(404).json({ ok: false, message: 'No consumers found to simulate.' });
            }
            payload = {
                consumerId: consumer._id.toString(),
                kwh: 5.2,
                voltageR: 210, voltageY: 235, voltageB: 238,
                currentR: 98, currentY: 12, currentB: 14,
                tamperFlags: ['MAGNET_INTERFERENCE', 'COVER_OPEN']
            };
        }

        const validatedData = meterEventSchema.parse(payload);
        const result = await processSingleEvent(validatedData, req);

        if (result.throttled) {
            return res.status(429).json({
                ok: false,
                code: 'THROTTLED',
                message: 'Throttled. Please wait 5 seconds before resubmitting for this consumer.'
            });
        }

        res.status(201).json({
            ok: true,
            message: isDemo ? 'DEMO CRITICAL: High-threat event injected successfully.' : 'Event processed successfully.',
            ...result
        });
    } catch (err: any) {
        console.error('[Ingest Handler Error]:', err);
        const errorDetail = err instanceof ZodError ? err.issues : err.message;
        res.status(err.status || 500).json({
            ok: false,
            code: err instanceof ZodError ? 'VALIDATION_ERROR' : 'SERVER_ERROR',
            message: err.message || 'Injection failed',
            details: errorDetail
        });
    }
};

// Main Ingestion Path
router.post('/inject', ingestLimiter, authenticate, requireRole(['ADMIN', 'ANALYST']), (req: AuthRequest, res: Response) => {
    handleIngestRequest(req, res);
});

// Alias legacy event path
router.post('/event', ingestLimiter, authenticate, requireRole(['ADMIN', 'ANALYST']), (req: AuthRequest, res: Response) => {
    handleIngestRequest(req, res);
});

// Demo Critical path
router.post('/demo-critical', authenticate, requireRole(['ADMIN', 'ANALYST']), (req: AuthRequest, res: Response) => {
    handleIngestRequest(req, res, true);
});

export default router;
