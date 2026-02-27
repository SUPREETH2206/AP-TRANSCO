import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/authMiddleware';
import Case from '../models/Case';
import Consumer from '../models/Consumer';
import mongoose from 'mongoose';

const router = Router();

const getDateQuery = (req: Request) => {
    const { startDate, endDate, range } = req.query;
    let start = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // default 30 days
    let end = new Date();
    end.setHours(23, 59, 59, 999);

    if (range === 'current') {
        start = new Date();
        start.setDate(1);
        start.setHours(0, 0, 0, 0);
    } else if (range === '6m') {
        start = new Date();
        start.setMonth(start.getMonth() - 6);
    } else if (range === '1y') {
        start = new Date();
        start.setFullYear(start.getFullYear() - 1);
    } else if (startDate) {
        start = new Date(startDate as string);
    }

    if (endDate) {
        end = new Date(endDate as string);
    }

    return { $gte: start, $lte: end };
};

// 1. KPIs
router.get('/kpis', authenticate, async (req: Request, res: Response) => {
    try {
        const dateRange = getDateQuery(req);
        const stats = await Case.aggregate([
            {
                $facet: {
                    statusCounts: [
                        { $match: { createdAt: dateRange } },
                        { $group: { _id: "$status", count: { $sum: 1 } } }
                    ],
                    riskLevels: [
                        { $match: { createdAt: dateRange } },
                        {
                            $group: {
                                _id: null,
                                highRisk: { $sum: { $cond: [{ $gte: ["$score", 70] }, 1, 0] } },
                                critical: { $sum: { $cond: [{ $gte: ["$score", 86] }, 1, 0] } },
                                totalLoss: { $sum: "$estimatedLossINR" },
                                totalRecovered: { $sum: { $cond: [{ $in: ["$status", ["CLOSED", "VERIFIED"]] }, "$estimatedLossINR", 0] } }
                            }
                        }
                    ],
                    last24h: [
                        { $match: { createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } },
                        { $count: "count" }
                    ]
                }
            }
        ]);

        const s = stats[0];
        const statusMap: any = {};
        s.statusCounts.forEach((i: any) => statusMap[i._id] = i.count);

        const rl = s.riskLevels[0] || { highRisk: 0, critical: 0, totalLoss: 0, totalRecovered: 0 };
        const l24 = s.last24h[0]?.count || 0;

        res.json({
            totalCases: s.statusCounts.reduce((acc: number, curr: any) => acc + curr.count, 0),
            openCases: statusMap['OPEN'] || 0,
            underReviewCases: statusMap['UNDER_REVIEW'] || 0,
            fieldAssignedCases: statusMap['FIELD_ASSIGNED'] || 0,
            verifiedCases: statusMap['VERIFIED'] || 0,
            closedCases: statusMap['CLOSED'] || 0,
            highRiskCases: rl.highRisk,
            criticalCases: rl.critical,
            totalEstimatedLossInr: rl.totalLoss,
            totalRecoveredInr: rl.totalRecovered,
            last24hNewCases: l24
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// 2. Charts
router.get('/charts', authenticate, async (req: Request, res: Response) => {
    try {
        const dateRange = getDateQuery(req);

        const trendData = await Case.aggregate([
            { $match: { createdAt: dateRange } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        const distData = await Case.aggregate([
            { $match: { createdAt: dateRange } },
            {
                $facet: {
                    severity: [
                        { $group: { _id: "$severity", count: { $sum: 1 } } }
                    ],
                    anomaly: [
                        { $group: { _id: "$anomalyType", count: { $sum: 1 } } }
                    ],
                    status: [
                        { $group: { _id: "$status", count: { $sum: 1 } } }
                    ]
                }
            }
        ]);

        const d = distData[0];

        res.json({
            dailyCaseTrend: trendData.map(i => ({ date: i._id, cases: i.count })),
            severityDistribution: d.severity.map((i: any) => ({ name: i._id, count: i.count })),
            anomalyTypeDistribution: d.anomaly.map((i: any) => ({ name: i._id, count: i.count })).sort((a: any, b: any) => b.count - a.count),
            statusDistribution: d.status.map((i: any) => ({ name: i._id, count: i.count }))
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// 3. Feeders
router.get('/feeders', authenticate, async (req: Request, res: Response) => {
    try {
        const dateRange = getDateQuery(req);
        const feederData = await Case.aggregate([
            { $match: { createdAt: dateRange } },
            { $lookup: { from: 'consumers', localField: 'consumerId', foreignField: '_id', as: 'consumer' } },
            { $unwind: '$consumer' },
            {
                $group: {
                    _id: '$consumer.feederId',
                    casesCount: { $sum: 1 },
                    sumScore: { $sum: '$score' },
                    totalLoss: { $sum: '$estimatedLossINR' }
                }
            },
            { $sort: { totalLoss: -1 } },
            { $limit: 10 }
        ]);

        res.json(feederData.map(f => ({
            feederId: f._id,
            casesCount: f.casesCount,
            avgScore: (f.sumScore / f.casesCount).toFixed(1),
            totalEstimatedLossInr: f.totalLoss
        })));
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// 4. Hotspots
router.get('/hotspots', authenticate, async (req: Request, res: Response) => {
    try {
        const dateRange = getDateQuery(req);
        const hotspots = await Case.aggregate([
            { $match: { createdAt: dateRange } },
            { $lookup: { from: 'consumers', localField: 'consumerId', foreignField: '_id', as: 'consumer' } },
            { $unwind: '$consumer' },
            {
                $group: {
                    _id: {
                        lat: { $round: [{ $arrayElemAt: ["$consumer.coordinates", 0] }, 4] },
                        lng: { $round: [{ $arrayElemAt: ["$consumer.coordinates", 1] }, 4] }
                    },
                    casesCount: { $sum: 1 },
                    sumScore: { $sum: '$score' }
                }
            }
        ]);

        res.json(hotspots.map(h => ({
            lat: h._id.lat,
            lng: h._id.lng,
            casesCount: h.casesCount,
            avgScore: parseFloat((h.sumScore / h.casesCount).toFixed(1)),
            intensity: h.casesCount * (h.sumScore / h.casesCount)
        })));
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// 5. Risky Consumers
router.get('/risky-consumers', authenticate, async (req: Request, res: Response) => {
    try {
        const dateRange = getDateQuery(req);
        const riskyCases = await Case.find({
            status: { $in: ['OPEN', 'UNDER_REVIEW', 'FIELD_ASSIGNED'] },
            createdAt: dateRange
        })
            .sort({ score: -1 })
            .limit(10)
            .populate('consumerId');

        res.json(riskyCases.map(rc => ({
            caseNo: rc.caseNumber,
            score: rc.score,
            severity: rc.severity,
            anomalyType: rc.anomalyType,
            consumer: {
                name: (rc.consumerId as any)?.name || 'Unknown',
                consumerNo: (rc.consumerId as any)?.consumerNumber || 'N/A',
                feederId: (rc.consumerId as any)?.feederId || 'N/A'
            },
            lossEstimateInr: rc.estimatedLossINR
        })));
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// 6. Area Hotspots (Administrative)
router.get('/hotspots/areas', authenticate, async (req: Request, res: Response) => {
    try {
        const dateRange = getDateQuery(req);
        const areaData = await Case.aggregate([
            { $match: { createdAt: dateRange } },
            { $lookup: { from: 'consumers', localField: 'consumerId', foreignField: '_id', as: 'consumer' } },
            { $unwind: '$consumer' },
            {
                $group: {
                    _id: '$consumer.district',
                    count: { $sum: 1 },
                    totalLoss: { $sum: '$estimatedLossINR' },
                    maxScore: { $max: '$score' }
                }
            },
            { $sort: { totalLoss: -1 } }
        ]);

        res.json(areaData.map(a => ({
            district: a._id || 'Unknown',
            count: a.count,
            totalLoss: a.totalLoss,
            maxScore: a.maxScore
        })));
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;
