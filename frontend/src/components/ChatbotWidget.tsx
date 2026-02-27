import { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, AlertTriangle, Activity, Briefcase } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/card';
import { Input } from './ui/input';
import api from '../lib/api';

type Message = {
    role: 'bot' | 'user';
    content: string | React.ReactNode;
};

export function ChatbotWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'bot', content: 'Hello. I am the AP TRANSCO Vigilance Assistant. How may I assist you with threat intelligence today?' }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isOpen]);

    const handleSend = async (text: string) => {
        if (!text.trim()) return;

        const userMsg: Message = { role: 'user', content: text };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        try {
            const lowerText = text.toLowerCase();
            let responseContent: string | React.ReactNode = null;

            // 1. Data-Heavy Local Intercepts (Speed & UI Components)
            if (lowerText.includes('highest risk feeders') || (lowerText.includes('top') && lowerText.includes('feeder'))) {
                const res = await api.get('/analytics/feeders');
                const top = res.data.slice(0, 3);
                responseContent = (
                    <div className="space-y-1">
                        <p className="font-semibold mb-2">Highest Exposure Feeders:</p>
                        {top.map((f: any, i: number) => (
                            <div key={i} className="text-xs bg-muted p-1.5 rounded-md border border-border">
                                <strong>{f.feederId}</strong>: ₹{(f.totalEstimatedLossInr / 100000).toFixed(2)}L
                            </div>
                        ))}
                    </div>
                );
            } else if (lowerText.includes('critical cases') || lowerText.includes('critical')) {
                const res = await api.get('/analytics/kpis');
                responseContent = (
                    <div className="flex items-center gap-2 text-xs">
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                        There are currently <strong>{res.data.criticalCases} CRITICAL</strong> cases pending.
                    </div>
                );
            } else if (lowerText.includes('risky consumers') || lowerText.includes('top consumers')) {
                const res = await api.get('/analytics/risky-consumers');
                const top = res.data.slice(0, 3);
                responseContent = (
                    <div className="space-y-1">
                        <p className="font-semibold mb-2">Top Suspicious Consumers:</p>
                        {top.map((c: any, i: number) => (
                            <div key={i} className="text-xs bg-muted p-1.5 rounded-md border border-border">
                                <strong>{c.name}</strong> ({c.consumerNo}) - Score: {c.score}
                            </div>
                        ))}
                    </div>
                );
            }

            // 2. Natural Language Fallback (Remote AI)
            if (!responseContent) {
                const res = await api.post('/chat', {
                    message: text,
                    history: messages.slice(-5).filter(m => typeof m.content === 'string')
                });
                responseContent = res.data.content;
            }

            setMessages(prev => [...prev, { role: 'bot', content: responseContent }]);
        } catch (err: any) {
            console.error('Chat Error:', err);
            const status = err.response?.status ? ` (HTTP ${err.response.status})` : '';
            const msg = err.response?.data?.message || err.message || 'Unknown error';
            setMessages(prev => [...prev, { role: 'bot', content: `API request failed${status}: ${msg}` }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="fixed bottom-12 right-6 z-[100] flex flex-col items-end">
            {isOpen && (
                <Card className="w-96 h-[550px] mb-4 shadow-2xl flex flex-col border-primary/20 bg-background overflow-hidden animate-in slide-in-from-bottom-5">
                    <CardHeader className="bg-primary text-primary-foreground p-3 flex flex-row items-center justify-between rounded-t-lg">
                        <div className="flex items-center gap-2">
                            <Bot className="w-5 h-5" />
                            <div>
                                <CardTitle className="text-sm font-bold tracking-wide leading-none">Vigilance Assistant</CardTitle>
                                <p className="text-[10px] text-primary-foreground/70 tracking-widest uppercase mt-1">Secure • Local Mode</p>
                            </div>
                        </div>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-primary-foreground hover:bg-primary-foreground/20 hover:text-white" onClick={() => setIsOpen(false)}>
                            <X className="w-4 h-4" />
                        </Button>
                    </CardHeader>

                    <CardContent className="flex-1 p-4 overflow-y-auto bg-muted/10 space-y-4" ref={scrollRef}>
                        {messages.map((m, i) => (
                            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`text-base py-2.5 px-4 rounded-xl max-w-[85%] ${m.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-none shadow-md' : 'bg-muted border border-border text-foreground rounded-bl-none shadow-sm'}`}>
                                    {m.content}
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="text-sm py-2 px-3 rounded-lg bg-muted border border-border text-muted-foreground rounded-tl-none flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                    <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                    <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                </div>
                            </div>
                        )}
                    </CardContent>

                    <div className="p-2 bg-muted/30 border-t border-border flex flex-col gap-1.5">
                        <div className="flex overflow-x-auto gap-2 pb-1 no-scrollbar text-sm">
                            <button onClick={() => handleSend("How does risk scoring work?")} className="whitespace-nowrap px-3 py-1.5 bg-background border border-border rounded-full hover:bg-muted text-muted-foreground font-medium shadow-sm transition-colors">Risk Scoring?</button>
                            <button onClick={() => handleSend("Show highest risk feeders")} className="whitespace-nowrap px-3 py-1.5 bg-background border border-border rounded-full hover:bg-muted text-muted-foreground font-medium shadow-sm transition-colors">Top Feeders</button>
                            <button onClick={() => handleSend("What do CRITICAL cases mean?")} className="whitespace-nowrap px-3 py-1.5 bg-background border border-border rounded-full hover:bg-muted text-muted-foreground font-medium shadow-sm transition-colors">Critical Cases?</button>
                        </div>
                        <CardFooter className="p-0 flex items-center gap-2 mt-1">
                            <Input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
                                placeholder="Type a command or ask me anything..."
                                className="h-10 text-sm bg-background focus-visible:ring-1 focus-visible:ring-primary focus-visible:ring-offset-0"
                            />
                            <Button size="icon" className="h-10 w-10 shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground shadow-md" onClick={() => handleSend(input)}>
                                <Send className="w-3.5 h-3.5" />
                            </Button>
                        </CardFooter>
                    </div>
                </Card>
            )}

            {!isOpen && (
                <Button
                    size="icon"
                    className="h-16 w-16 rounded-full shadow-2xl bg-primary hover:bg-primary/90 text-primary-foreground group relative flex items-center justify-center border-4 border-background"
                    onClick={() => setIsOpen(true)}
                    title="Vigilance Assistant"
                >
                    <Bot className="w-8 h-8 group-hover:scale-110 transition-transform" />
                    <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full border-2 border-background animate-pulse shadow-lg text-[8px] flex items-center justify-center font-bold text-white">1</span>
                </Button>
            )}
        </div>
    );
}
