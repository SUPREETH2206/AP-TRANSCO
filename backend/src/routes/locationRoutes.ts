import { Router } from 'express';
import Location from '../models/Location';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

// Get all districts
router.get('/districts', authenticate, async (req, res) => {
    try {
        const districts = await Location.distinct('district');
        res.json(districts.sort());
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// Get mandals for a district
router.get('/mandals/:district', authenticate, async (req, res) => {
    try {
        const mandals = await Location.distinct('mandal', { district: req.params.district });
        res.json(mandals.sort());
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// Get localities for a mandal
router.get('/localities/:mandal', authenticate, async (req, res) => {
    try {
        const localities = await Location.find({ mandal: req.params.mandal })
            .select('locality pincode')
            .sort({ locality: 1 });
        res.json(localities);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;
