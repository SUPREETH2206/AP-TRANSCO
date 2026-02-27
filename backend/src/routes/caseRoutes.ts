import { Router, Request, Response } from 'express';
import Case from '../models/Case';
import AccessLog from '../models/AccessLog';
import { authenticate, AuthRequest, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
    try {
        const { role, id } = req.user;
        let query: any = {};

        // FIELD users can only view cases assigned to them
        if (role === 'FIELD') query = { assignedOfficerId: id };

        const cases = await Case.find(query).populate('consumerId').sort({ createdAt: -1 });

        // Map consumerId to consumer for frontend compatibility
        const mappedCases = cases.map(c => {
            const obj = c.toObject();
            return {
                ...obj,
                consumer: obj.consumerId,
                consumerId: (obj.consumerId as any)?._id
            };
        });

        res.json(mappedCases);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
    try {
        const caseData = await Case.findById(req.params.id)
            .populate('consumerId')
            .populate('assignedOfficerId', 'name role');

        if (!caseData) return res.status(404).json({ message: 'Case not found' });

        // Normalize for frontend
        const obj = caseData.toObject();
        const responseData = {
            ...obj,
            id: obj._id, // Ensure .id is available
            consumer: obj.consumerId,
            assignedOfficer: obj.assignedOfficerId
        };

        res.json(responseData);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

router.put('/:id', authenticate, async (req: AuthRequest, res: Response) => {
    try {
        const { status, note, assignedTo } = req.body;
        const caseData = await Case.findById(req.params.id);
        if (!caseData) return res.status(404).json({ message: 'Case not found' });

        // Authorization check: 
        // Admin/Analyst can change anything.
        // Field can ONLY add notes/Inspection report if assigned OR status is FIELD_ASSIGNED.
        const isAdminOrAnalyst = ['ADMIN', 'ANALYST'].includes(req.user.role);
        const isAssignedField = req.user.role === 'FIELD' && String(caseData.assignedOfficerId) === String(req.user.id);

        if (!isAdminOrAnalyst && !isAssignedField) {
            return res.status(403).json({ message: 'Access denied: You are not authorized to modify this case' });
        }

        if (req.user.role === 'FIELD' && status && status !== caseData.status) {
            // Field cannot change status directly unless it's a specific report flow (handled by notes)
            // For now, let's say they can't change status to 'CLOSED' or 'RESOLVED'
            return res.status(403).json({ message: 'Field officers cannot change case status independently' });
        }

        const newTimeline = Array.isArray(caseData.timeline) ? [...caseData.timeline] : [];
        if (note || status) {
            newTimeline.push({
                status: status || caseData.status,
                note: note || `Status updated to ${status}`,
                timestamp: new Date().toISOString(),
                updatedBy: req.user.id
            });
        }

        caseData.status = status || caseData.status;
        if (assignedTo && req.user.role !== 'FIELD') {
            caseData.assignedOfficerId = assignedTo;
        }
        caseData.timeline = newTimeline;

        await caseData.save();

        await AccessLog.create({
            userId: req.user.id,
            action: 'UPDATE',
            resource: `Case ${caseData._id}`,
            status: 'SUCCESS'
        });

        res.json(caseData);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
    try {
        const { consumerId, consumerNo, anomalyType, description, severity, district } = req.body;

        const count = await Case.countDocuments();
        const caseNumber = `CASE-${district || 'AP'}-${String(count + 1).padStart(5, '0')}`;

        const newCase = await Case.create({
            caseNumber,
            consumerId, // In demo, we assume valid consumerId
            anomalyType,
            description,
            severity,
            score: severity === 'CRITICAL' ? 95 : severity === 'HIGH' ? 75 : 45,
            reasons: [description],
            estimatedLossINR: Math.floor(Math.random() * 50000) + 10000,
            createdBy: req.user.id,
            status: 'OPEN',
            timeline: [{
                status: 'OPEN',
                note: `Case created by ${req.user.role} officer`,
                timestamp: new Date().toISOString(),
                updatedBy: req.user.id
            }]
        });

        res.status(201).json(newCase);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to create case' });
    }
});

export default router;
