import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, Bot, User, Sparkles, Loader2, Edit3, Check, Menu, Plus } from 'lucide-react';
import { optimizePrompt, generateResponse } from './api/gemini';
import './index.css';

function App() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: 'Hello! I am your Prompt Enhancer. Type a raw, simple idea below, and I will structure it into a high-quality prompt for you to review before we generate the final answer.'
    }
  ]);
  const [input, setInput] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // The draft of the enhanced prompt currently being edited
  const [enhancedDraft, setEnhancedDraft] = useState('');
  
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, enhancedDraft, isEnhancing, isGenerating]);

  const handleEnhance = async (e) => {
    e.preventDefault();
    if (!input.trim() || isEnhancing || isGenerating) return;

    const rawInput = input.trim();
    setInput('');
    
    // Add the user's raw idea to chat for history
    setMessages(prev => [...prev, {
      id: Date.now(),
      role: 'user',
      content: rawInput,
      isRaw: true
    }]);

    setIsEnhancing(true);
    try {
      const optimized = await optimizePrompt(rawInput);
      setEnhancedDraft(optimized);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: 'system',
        content: `Error: ${error.message}`
      }]);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleGenerate = async () => {
    if (!enhancedDraft.trim()) return;

    const finalPrompt = enhancedDraft.trim();
    setEnhancedDraft('');

    // Show the finalized prompt as if the user sent it
    setMessages(prev => [...prev, {
      id: Date.now(),
      role: 'user',
      content: finalPrompt,
      isFinalized: true
    }]);

    setIsGenerating(true);
    try {
      const result = await generateResponse(finalPrompt);
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: 'assistant',
        content: result
      }]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: 'system',
        content: `Error: ${error.message}`
      }]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className="sidebar" style={{ width: '260px', backgroundColor: 'var(--surface-color)', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', padding: '1rem' }}>
        <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={() => {
          setMessages([{ id: 1, role: 'assistant', content: 'Hello! I am your Prompt Enhancer...' }]);
          setEnhancedDraft('');
          setInput('');
        }}>
          <Plus size={18} /> New Chat
        </button>
        <div style={{ marginTop: '2rem', flex: 1, overflowY: 'auto' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Recent</p>
          {/* Mock history */}
          <div style={{ padding: '0.5rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem', cursor: 'pointer' }}>Blog about React...</div>
          <div style={{ padding: '0.5rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem', cursor: 'pointer' }}>Explain quantum physics...</div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="main-content" style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-color)', position: 'relative' }}>
        
        {/* Header */}
        <header className="glass-panel" style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderRadius: 0, zIndex: 10 }}>
          <h2 style={{ fontSize: '1.2rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={20} color="var(--accent-color)" /> Prompt Enhancer UI
          </h2>
        </header>

        {/* Chat Feed */}
        <div className="chat-feed" style={{ flex: 1, overflowY: 'auto', padding: '2rem 10%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {messages.map(msg => (
            <div key={msg.id} style={{ display: 'flex', gap: '1rem', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
              <div style={{ 
                width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                backgroundColor: msg.role === 'user' ? 'var(--accent-color)' : (msg.role === 'system' ? '#ef4444' : 'var(--surface-color)'),
                border: msg.role === 'assistant' ? '1px solid var(--border-color)' : 'none'
              }}>
                {msg.role === 'user' ? <User size={20} color="#fff" /> : (msg.role === 'system' ? '!' : <Bot size={20} color="var(--text-primary)" />)}
              </div>
              <div style={{ 
                maxWidth: '80%', padding: '1rem 1.25rem', borderRadius: '12px',
                backgroundColor: msg.role === 'user' ? 'var(--surface-color)' : 'transparent',
                border: msg.role === 'user' ? '1px solid var(--border-color)' : 'none',
                color: msg.role === 'system' ? '#ef4444' : 'var(--text-primary)'
              }}>
                {msg.isRaw && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Edit3 size={14}/> Raw Input</div>}
                {msg.isFinalized && <div style={{ fontSize: '0.8rem', color: 'var(--accent-color)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Sparkles size={14}/> Finalized Prompt</div>}
                <div className="markdown-body">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              </div>
            </div>
          ))}

          {/* Loading Enhancing State */}
          {isEnhancing && (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--surface-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-color)' }}>
                <Bot size={20} color="var(--text-primary)" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-color)' }}>
                <Loader2 size={18} className="spin" /> <span>Enhancing your prompt...</span>
              </div>
            </div>
          )}

          {/* Editable Draft Card */}
          {enhancedDraft && !isGenerating && (
            <div className="glass-panel" style={{ margin: '1rem 0', padding: '1.5rem', border: '1px solid var(--accent-color)', boxShadow: '0 4px 20px rgba(139, 92, 246, 0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-color)', fontSize: '1.1rem' }}>
                  <Sparkles size={18} /> Optimized Prompt Draft
                </h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Edit below before generating</span>
              </div>
              <textarea
                className="textarea"
                style={{ minHeight: '200px', backgroundColor: 'rgba(0,0,0,0.2)', marginBottom: '1rem' }}
                value={enhancedDraft}
                onChange={(e) => setEnhancedDraft(e.target.value)}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button className="btn btn-secondary" onClick={() => setEnhancedDraft('')}>Cancel</button>
                <button className="btn btn-primary" onClick={handleGenerate}>
                  <Check size={18} /> Generate Response
                </button>
              </div>
            </div>
          )}

          {/* Loading Generation State */}
          {isGenerating && (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--surface-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-color)' }}>
                <Bot size={20} color="var(--text-primary)" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                <Loader2 size={18} className="spin" /> <span>Generating response...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={{ padding: '1.5rem 10%', backgroundImage: 'linear-gradient(to top, var(--bg-color) 80%, transparent)' }}>
          <form onSubmit={handleEnhance} style={{ position: 'relative' }}>
            <textarea
              className="textarea"
              style={{ paddingRight: '3rem', minHeight: '60px', height: '60px', overflow: 'hidden' }}
              placeholder={enhancedDraft ? "Edit the draft above..." : "Type a raw idea (e.g., 'write a blog about React hooks')..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={!!enhancedDraft || isEnhancing || isGenerating}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleEnhance(e);
                }
              }}
            />
            <button 
              type="submit" 
              className="btn btn-primary"
              style={{ position: 'absolute', right: '0.5rem', bottom: '0.5rem', padding: '0.5rem', borderRadius: '8px' }}
              disabled={!input.trim() || !!enhancedDraft || isEnhancing || isGenerating}
            >
              <Send size={18} />
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            AI can make mistakes. Review the enhanced prompt before generating.
          </div>
        </div>

      </div>
      
      {/* Spin Animation injected directly for loaders */}
      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

export default App;
