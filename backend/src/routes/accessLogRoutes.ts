import { Router, Request, Response } from 'express';
import AccessLog from '../models/AccessLog';
import { authenticate, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.get('/me', authenticate, async (req: any, res: Response) => {
    try {
        const logs = await AccessLog.find({ userId: req.user.id })
            .sort({ timestamp: -1 })
            .limit(20);
        res.json(logs);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

router.get('/', authenticate, requireRole(['ADMIN']), async (req: Request, res: Response) => {
    try {
        const logs = await AccessLog.find({})
            .populate('userId', 'name email role')
            .sort({ timestamp: -1 })
            .limit(100);

        // Map userId to user for frontend compatibility + Mask IP
        const mappedLogs = logs.map(l => {
            const obj = l.toObject();
            const ip = obj.ipAddress || '0.0.0.0';
            const maskedIp = ip.split('.').slice(0, 3).join('.') + '.xxx';

            return {
                ...obj,
                ipAddress: maskedIp,
                user: obj.userId,
                userId: (obj.userId as any)?._id
            };
        });

        res.json(mappedLogs);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

router.delete('/', authenticate, requireRole(['ADMIN']), async (req: Request, res: Response) => {
    try {
        await AccessLog.deleteMany({});
        res.json({ message: 'All access logs have been cleared.' });
    } catch (err) {
        res.status(500).json({ message: 'Server Error clearing logs' });
    }
});

export default router;
