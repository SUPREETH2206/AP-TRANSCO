import { Router, Request, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/authMiddleware';
import OpenAI from 'openai';

const router = Router();

const openai = process.env.OPENAI_API_KEY
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null;

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
    try {
        const { message, history } = req.body;
        const userRole = req.user.role;
        const userName = req.user.name;

        if (!openai) {
            console.log('[CHAT] OpenAI Key missing, using DB Fallback');
            const lowerMsg = message.toLowerCase();

            if (lowerMsg.includes('highest risk feeders') || lowerMsg.includes('top feeder')) {
                const results = await require('../models/Case').default.aggregate([
                    { $lookup: { from: 'consumers', localField: 'consumerId', foreignField: '_id', as: 'consumer' } },
                    { $unwind: '$consumer' },
                    { $group: { _id: '$consumer.feederId', totalLoss: { $sum: '$estimatedLossINR' } } },
                    { $sort: { totalLoss: -1 } },
                    { $limit: 3 }
                ]);
                return res.json({
                    content: `(DB Stats) The highest risk feeders currently are: ${results.map((f: any) => `${f._id} (₹${(f.totalLoss / 100000).toFixed(1)}L loss)`).join(', ')}. Monitoring is prioritized for these zones.`,
                    isMock: true
                });
            } else if (lowerMsg.includes('critical')) {
                const count = await require('../models/Case').default.countDocuments({ severity: 'CRITICAL', status: { $ne: 'CLOSED' } });
                return res.json({
                    content: `(DB Stats) There are ${count} active CRITICAL cases requiring immediate attention. Dispatch teams have been alerted for scores > 90.`,
                    isMock: true
                });
            } else if (lowerMsg.includes('risky') || lowerMsg.includes('top consumer')) {
                const consumers = await require('../models/Case').default.find({ status: { $ne: 'CLOSED' } }).sort({ score: -1 }).limit(3).populate('consumerId');
                return res.json({
                    content: `(DB Stats) Top 3 High-Risk Consumers: ${consumers.map((c: any) => `${(c.consumerId as any)?.name} (Score: ${c.score}, Est. Loss: ₹${c.estimatedLossINR})`).join(', ')}.`,
                    isMock: true
                });
            }

            return res.json({
                content: `(DB Fallback) I've analyzed your query: "${message}". Without an OPENAI_API_KEY, I can only provide basic DB metrics. Please ask about "highest risk feeders", "critical cases", or "risky consumers", or use the predefined pills.`,
                isMock: true
            });
        }

        const systemPrompt = `You are the AP TRANSCO Power Theft Intelligence Assistant (PTIS-AI). 
        You help ${userRole} officers (like ${userName}) analyze grid security and vigilance cases.
        Adhere to G.O. Ms 42 (Grid Security Protocol) and Vigilance Annexure A.
        Terminology: METER_TAMPER (Priority 1), LOAD_DROP (Priority 2), PHASE_IMBALANCE, NEUTRAL_TAMPER.
        Thresholds: Risk Score > 85 requires C.A.N (Critical Anomaly Notification) and field dispatch within 6h.
        Districts: Visakhapatnam, Guntur, NTR (Vijayawada), Tirupati, YSR Kadapa.
        Be extremely professional, concise, and focused on recovery and enforcement.`;

        const response = await openai.chat.completions.create({
            model: process.env.OPENAI_MODEL || "gpt-3.5-turbo",
            messages: [
                { role: "system", content: systemPrompt },
                ...(history || []).map((h: any) => ({ role: h.role === 'bot' ? 'assistant' : 'user', content: String(h.content) })),
                { role: "user", content: message }
            ],
            max_tokens: 500
        });

        res.json({ content: response.choices[0].message.content });
    } catch (err: any) {
        console.error('Chat AI Error:', err);
        res.status(500).json({ message: 'AI processing failed', error: err.message });
    }
});

export default router;
