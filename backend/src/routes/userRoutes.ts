import { Router, Request, Response } from 'express';
import User from '../models/User';
import bcrypt from 'bcryptjs';
import { authenticate, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.get('/', authenticate, requireRole(['ADMIN']), async (req: Request, res: Response) => {
    try {
        const users = await User.find({}).select('-passwordHash');
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
});

router.post('/', authenticate, requireRole(['ADMIN']), async (req: Request, res: Response) => {
    try {
        const { name, email, password, role, department } = req.body;
        let existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            name,
            email,
            passwordHash,
            role,
            department: department || 'Vigilance'
        });

        res.status(201).json({ id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role, department: newUser.department });
    } catch (err) {
        console.error('[User Creation Error]', err);
        res.status(500).json({ message: 'Server Error creating user' });
    }
});

router.patch('/:id/revoke', authenticate, requireRole(['ADMIN']), async (req: Request, res: Response) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.isActive = false;
        await user.save();

        res.json({ message: `Access for user ${user.name} has been revoked successfully.` });
    } catch (err) {
        console.error('[User Revoke Error]', err);
        res.status(500).json({ message: 'Server Error during revocation' });
    }
});

export default router;
