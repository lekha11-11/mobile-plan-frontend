import React, { useState, useEffect, useRef } from 'react';
import { aiService } from '../services/api';

const AIChat = () => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const chatEndRef = useRef(null);

    // Auto-scroll to bottom whenever messages change
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleAsk = async () => {
        const trimmedInput = input.trim();
        if (!trimmedInput || isLoading) return;

        // 1. Add User Message to UI
        const userMsg = { role: 'user', text: trimmedInput };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setIsLoading(true);

        try {
            // 2. Call the API (Uses the 'prompt' key we fixed in api.js)
            const res = await aiService.askAI(trimmedInput); 
            
            // 3. Add AI Response to UI (Uses 'answer' key from Java Controller)
            const aiMsg = { role: 'ai', text: res.data.answer };
            setMessages(prev => [...prev, aiMsg]);
        } catch (err) {
            console.error("Chat Error:", err);
            const errorText = err.response?.status === 403 
                ? "Error: Access Denied (Check Security Config)" 
                : "Error: Could not connect to the server.";
            
            setMessages(prev => [...prev, { role: 'ai', text: errorText }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '12px', maxWidth: '450px', margin: '20px auto', fontFamily: 'Arial', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
            <h3 style={{ textAlign: 'center', color: '#333', marginBottom: '20px' }}>📱 Telecom Assistant</h3>
            
            <div style={{ height: '350px', overflowY: 'auto', marginBottom: '15px', padding: '15px', background: '#fcfcfc', borderRadius: '8px', border: '1px solid #eee' }}>
                {messages.length === 0 && (
                    <p style={{ textAlign: 'center', color: '#999', marginTop: '100px' }}>Ask me about plans, recharge, or balance!</p>
                )}
                
                {messages.map((m, i) => (
                    <div key={`${m.role}-${i}`} style={{ textAlign: m.role === 'user' ? 'right' : 'left', margin: '12px 0' }}>
                        <div style={{ fontSize: '10px', color: '#888', marginBottom: '4px' }}>
                            {m.role === 'user' ? 'You' : 'Assistant'}
                        </div>
                        <div style={{ 
                            display: 'inline-block', 
                            padding: '10px 14px', 
                            borderRadius: '15px', 
                            maxWidth: '85%',
                            whiteSpace: 'pre-line',
                            lineHeight: '1.4',
                            background: m.role === 'user' ? '#007bff' : '#f1f1f1', 
                            color: m.role === 'user' ? 'white' : '#333',
                            borderBottomRightRadius: m.role === 'user' ? '2px' : '15px',
                            borderBottomLeftRadius: m.role === 'ai' ? '2px' : '15px'
                        }}>
                            {m.text}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div style={{ textAlign: 'left', margin: '10px 0' }}>
                        <div style={{ display: 'inline-block', padding: '10px', borderRadius: '15px', background: '#f1f1f1', color: '#888', fontSize: '12px' }}>
                            Assistant is typing...
                        </div>
                    </div>
                )}
                <div ref={chatEndRef} />
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
                <input 
                    value={input} 
                    onChange={(e) => setInput(e.target.value)} 
                    onKeyPress={(e) => e.key === 'Enter' && handleAsk()}
                    placeholder="Type 'recharge' or 'plans'..." 
                    disabled={isLoading}
                    style={{ flex: 1, padding: '12px 16px', borderRadius: '25px', border: '1px solid #ddd', outline: 'none', fontSize: '14px' }} 
                />
                <button 
                    onClick={handleAsk} 
                    disabled={isLoading || !input.trim()}
                    style={{ 
                        padding: '10px 20px', 
                        background: isLoading ? '#ccc' : '#007bff', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '25px', 
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        transition: 'background 0.2s'
                    }}
                >
                    Send
                </button>
            </div>
        </div>
    );
};

export default AIChat;