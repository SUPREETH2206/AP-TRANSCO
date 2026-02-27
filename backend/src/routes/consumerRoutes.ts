import mongoose from 'mongoose';
import { Router, Response } from 'express';
import { authenticate, AuthRequest, requireRole } from '../middleware/authMiddleware';
import Consumer from '../models/Consumer';
import AccessLog from '../models/AccessLog';
import Case from '../models/Case';
import MeterEvent from '../models/MeterEvent';

const router = Router();

router.get('/', authenticate, requireRole(['ADMIN', 'ANALYST', 'FIELD']), async (req: AuthRequest, res: Response) => {
    try {
        const consumers = await Consumer.find({}).sort({ name: 1 });
        res.json(consumers);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

router.get('/:id', authenticate, requireRole(['ADMIN', 'ANALYST', 'FIELD']), async (req: AuthRequest, res: Response) => {
    try {
        const consumer = await Consumer.findById(req.params.id);
        if (!consumer) {
            return res.status(404).json({ message: 'Consumer not found' });
        }

        const cases = await Case.find({ consumerId: consumer._id });
        const meterEvents = await MeterEvent.find({ consumerId: consumer._id }).sort({ timestamp: -1 }).limit(20);

        const result = {
            ...consumer.toObject(),
            cases,
            meterEvents
        };

        res.json(result);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

router.post('/', authenticate, requireRole(['ADMIN']), async (req: AuthRequest, res: Response) => {
    try {
        const {
            consumerNumber,
            name,
            address,
            district,
            mandal,
            locality,
            pincode,
            feederId,
            coordinates,
            connectionType,
            sanctionedLoadKW
        } = req.body;

        if (!consumerNumber || !name || !address) {
            return res.status(400).json({ message: 'Missing required consumer fields' });
        }

        const existing = await Consumer.findOne({ consumerNumber });
        if (existing) {
            return res.status(400).json({ message: 'Consumer Number already registered' });
        }

        const consumer = await Consumer.create({
            consumerNumber,
            name,
            address: address || `${locality}, ${mandal}, ${district}`,
            district,
            mandal,
            locality,
            pincode,
            feederId: feederId || 'UNKNOWN',
            coordinates: coordinates || [80.6480, 16.5062],
            connectionType: connectionType || 'DOMESTIC',
            sanctionedLoadKW: Number(sanctionedLoadKW) || 5.0
        });

        // Add access log for the creation
        await AccessLog.create({
            userId: req.user.id,
            action: 'CREATE',
            resource: `Consumer ${consumer.consumerNumber}`,
            status: 'SUCCESS',
        });

        res.status(201).json(consumer);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error adding consumer' });
    }
});

router.get('/:id/history', authenticate, requireRole(['ADMIN', 'ANALYST', 'FIELD']), async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { range } = req.query;

        let monthsToFetch = 1;
        if (range === '6m') monthsToFetch = 6;
        if (range === '1y') monthsToFetch = 12;

        const start = new Date();
        start.setMonth(start.getMonth() - monthsToFetch + 1);
        start.setDate(1);
        start.setHours(0, 0, 0, 0);

        const history = await MeterEvent.aggregate([
            {
                $match: {
                    consumerId: new mongoose.Types.ObjectId(id),
                    timestamp: { $gte: start }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: "$timestamp" },
                        month: { $month: "$timestamp" }
                    },
                    totalEnergyKwh: { $sum: "$energyKwh" },
                    avgVoltage: { $avg: "$voltage" },
                    avgCurrent: { $avg: "$current" },
                    anomalyCount: { $sum: { $cond: ["$isAnomalous", 1, 0] } },
                    eventCount: { $sum: 1 }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        
        const formatted = [];
        let baseKwh = 5240; // Simulated base for the start of history
        
        for (let j = 0; j < history.length; j++) {
            const h = history[j];
            const energy = Math.round(h.totalEnergyKwh * 10) / 10;
            const startKwh = baseKwh;
            const endKwh = startKwh + energy;
            const rate = 7.45;
            
            formatted.push({
                month: `${monthNames[h._id.month - 1]} ${h._id.year}`,
                energy,
                startKwh,
                endKwh,
                rate,
                avgVolts: Math.round(h.avgVoltage * 10) / 10,
                avgAmps: Math.round(h.avgCurrent * 10) / 10,
                amount: Math.floor(energy * rate),
                anomalies: h.anomalyCount,
                eventCount: h.eventCount
            });
            
            baseKwh = endKwh; // Carry forward for next month
        }

        res.json(formatted);
    } catch (err) {
        console.error('[History API Error]', err);
        res.status(500).json({ message: 'Failed to fetch consumer history' });
    }
});

export default router;
