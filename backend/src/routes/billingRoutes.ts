import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/authMiddleware';

const router = Router();

router.post('/generate-6m', authenticate, async (req: AuthRequest, res: Response) => {
    try {
        const { consumerNo } = req.body;
        const months = ['Sep 2025', 'Oct 2025', 'Nov 2025', 'Dec 2025', 'Jan 2026', 'Feb 2026'];
        const seed = consumerNo ? parseInt(consumerNo.toString().replace(/\D/g, '')) || 123 : 123;

        let cumulativeKwh = (seed % 10000) + 5000;

        const generateData = months.map((month, i) => {
            const seasonalFactor = Math.sin((i / 5) * Math.PI) * 0.2 + 1;
            const energyUnits = Math.floor((120 + (seed % 150)) * seasonalFactor);

            const startKwh = cumulativeKwh;
            const endKwh = startKwh + energyUnits;
            cumulativeKwh = endKwh;

            // Tariff logic as requested
            const tariffPerUnit = 6 + (seed % 4); // ₹6 to ₹9
            const fixedCharges = 80 + (seed % 170); // ₹80 to ₹250
            const amount = (energyUnits * tariffPerUnit) + fixedCharges;

            return {
                month,
                energy: energyUnits,
                startKwh,
                endKwh,
                rate: tariffPerUnit,
                fixedCharges,
                amount: Math.floor(amount),
                anomalies: (i === 4 || i === 5) && (seed % 3 === 0) ? 1 : 0
            };
        });

        res.json(generateData);
    } catch (err) {
        res.status(500).json({ message: 'Failed to generate billing data' });
    }
});

export default router;
