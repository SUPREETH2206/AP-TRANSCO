import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { authenticate, AuthRequest } from '../middleware/authMiddleware';
import rateLimit from 'express-rate-limit';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10,
    message: { message: 'Too many login attempts, please try again after 15 minutes' },
    standardHeaders: true,
    legacyHeaders: false,
});

router.post('/login', loginLimiter, async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        console.log(`[AUTH] Login attempt for: ${email}`);

        const user = await User.findOne({ email });
        if (!user) {
            console.log(`[AUTH] User not found: ${email}`);
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        if (!user.isActive) {
            console.log(`[AUTH] Account revoked/inactive: ${email}`);
            return res.status(403).json({ message: 'Account has been revoked. Contact Admin.' });
        }

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            console.log(`[AUTH] Password mismatch for: ${email}`);
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const payload = { id: user.id, role: user.role, name: user.name };
        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });

        res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                department: (user as any).department
            }
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ message: 'Server Error' });
    }
});

router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
    try {
        const user = await User.findById(req.user.id).select('-passwordHash');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// DEBUG ENDPOINT: Verify seeded users
router.get('/debug-users', async (req: Request, res: Response) => {
    try {
        const users = await User.find({}).select('email name role department');
        res.json({
            count: users.length,
            users
        });
    } catch (err) {
        res.status(500).json({ message: 'Debug failed' });
    }
});

export default router;
