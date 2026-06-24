import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Send,
  Bot,
  User,
  Sparkles,
  Loader2,
  Edit3,
  Check,
  Plus,
  Clipboard,
  RefreshCcw,
  BookOpen,
  ListChecks
} from 'lucide-react';
import { optimizePrompt, generateResponse } from './api/gemini';
import { promptTemplates } from './promptTemplates';
import './index.css';

const STORAGE_KEY = 'prompt-enhancer-ui-sessions';

const defaultSession = {
  id: 1,
  name: 'Untitled session',
  createdAt: new Date().toISOString(),
  messages: [
    {
      id: 1,
      role: 'assistant',
      content: 'Hello! I am your Prompt Enhancer. Type a raw idea below, and I will structure it into a high-quality prompt for you to review before we generate the final answer.'
    }
  ]
};

function loadSessions() {
  if (typeof window === 'undefined') return [defaultSession];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [defaultSession];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch (error) {
    console.warn('Failed to load sessions:', error);
  }
  return [defaultSession];
}

function saveSessions(sessions) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch (error) {
    console.warn('Failed to save sessions:', error);
  }
}

function getPromptQuality(prompt) {
  const criteria = [
    { label: 'Role / Persona', test: /role|persona/i },
    { label: 'Context', test: /context|background|scenario/i },
    { label: 'Goal / Task', test: /goal|task|objective/i },
    { label: 'Output Format', test: /format|bullet|list|paragraph|style|tone/i }
  ];

  return criteria.map((item) => ({
    label: item.label,
    passed: item.test.test(prompt)
  }));
}

function downloadMarkdown(session) {
  const markdown = [`# ${session.name}`];

  session.messages.forEach((message) => {
    markdown.push(`\n---\n\n**${message.role.toUpperCase()}**\n\n${message.content}`);
  });

  const blob = new Blob([markdown.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${session.name.replace(/[^a-z0-9]+/gi, '_').toLowerCase() || 'session'}.md`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function App() {
  const [sessions, setSessions] = useState(() => loadSessions());
  const [activeSessionId, setActiveSessionId] = useState(sessions[0]?.id || defaultSession.id);
  const [input, setInput] = useState('');
  const [enhancedDraft, setEnhancedDraft] = useState('');
  const [tone, setTone] = useState('Balanced');
  const [outputStyle, setOutputStyle] = useState('Detailed');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const messagesEndRef = useRef(null);
  const activeSession = sessions.find((session) => session.id === activeSessionId) || sessions[0] || defaultSession;

  useEffect(() => {
    if (!sessions.some((session) => session.id === activeSessionId) && sessions.length > 0) {
      setActiveSessionId(sessions[0].id);
    }
  }, [sessions, activeSessionId]);

  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession.messages, enhancedDraft, isEnhancing, isGenerating]);

  const addMessage = (message) => {
    setSessions((prev) => prev.map((session) =>
      session.id === activeSessionId
        ? { ...session, messages: [...session.messages, message] }
        : session
    ));
  };

  const handleEnhance = async (event) => {
    event.preventDefault();
    if (!input.trim() || isEnhancing || isGenerating) return;

    const rawInput = input.trim();
    setInput('');
    setSelectedTemplate(null);

    addMessage({
      id: Date.now(),
      role: 'user',
      content: rawInput,
      isRaw: true
    });

    setIsEnhancing(true);

    try {
      const optimized = await optimizePrompt(rawInput, tone, outputStyle);
      setEnhancedDraft(optimized);
    } catch (error) {
      addMessage({
        id: Date.now(),
        role: 'system',
        content: `Error: ${error.message}`
      });
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleGenerate = async () => {
    if (!enhancedDraft.trim()) return;

    const finalPrompt = enhancedDraft.trim();
    setEnhancedDraft('');

    addMessage({
      id: Date.now(),
      role: 'user',
      content: finalPrompt,
      isFinalized: true
    });

    setIsGenerating(true);

    try {
      const result = await generateResponse(finalPrompt);
      addMessage({
        id: Date.now(),
        role: 'assistant',
        content: result
      });
    } catch (error) {
      addMessage({
        id: Date.now(),
        role: 'system',
        content: `Error: ${error.message}`
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNewSession = () => {
    const nextSession = {
      id: Date.now(),
      name: `Session ${sessions.length + 1}`,
      createdAt: new Date().toISOString(),
      messages: [
        {
          id: 1,
          role: 'assistant',
          content: 'Hello! I am your Prompt Enhancer. Type a raw idea below, and I will structure it into a high-quality prompt for you to review before we generate the final answer.'
        }
      ]
    };
    setSessions((prev) => [nextSession, ...prev]);
    setActiveSessionId(nextSession.id);
    setInput('');
    setEnhancedDraft('');
    setSelectedTemplate(null);
  };

  const handleSelectSession = (sessionId) => {
    setActiveSessionId(sessionId);
    setEnhancedDraft('');
    setSelectedTemplate(null);
  };

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
    setInput(template.example);
  };

  const handleCopy = async (text) => {
    await navigator.clipboard.writeText(text);
  };

  const handleResetFlow = () => {
    setEnhancedDraft('');
    setInput('');
    setSelectedTemplate(null);
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="sidebar-header">
            <div>
              <p className="sidebar-label">Sessions</p>
              <h2>Prompt history</h2>
            </div>
            <button className="btn btn-secondary sidebar-button" onClick={handleNewSession}>
              <Plus size={16} /> New session
            </button>
          </div>

          <div className="session-list">
            {sessions.map((session) => (
              <button
                key={session.id}
                className={`session-card ${session.id === activeSessionId ? 'active' : ''}`}
                onClick={() => handleSelectSession(session.id)}
              >
                <div>
                  <strong>{session.name}</strong>
                  <p>{new Date(session.createdAt).toLocaleString()}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label-row">
            <h3>Prompt templates</h3>
            <ListChecks size={18} />
          </div>
          <div className="template-grid">
            {promptTemplates.map((template) => (
              <button key={template.id} className="template-card" onClick={() => handleSelectTemplate(template)}>
                <div className="template-header">
                  <BookOpen size={16} />
                  <span>{template.title}</span>
                </div>
                <p>{template.description}</p>
                <small>{template.example}</small>
              </button>
            ))}
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="main-header">
          <div>
            <h1>Prompt Enhancer</h1>
            <p>Convert rough ideas into polished AI prompts, save sessions, and reuse templates.</p>
          </div>
          <div className="header-badge">
            <Sparkles size={18} /> Prompt engineering made easier
          </div>
        </header>

        <section className="chat-grid">
          <div className="chat-panel">
            <div className="chat-feed">
              {activeSession.messages.map((msg) => (
                <div key={msg.id} className={`chat-message ${msg.role}`}>
                  <div className="avatar">
                    {msg.role === 'user' ? <User size={18} /> : msg.role === 'assistant' ? <Bot size={18} /> : '!'}
                  </div>
                  <div className="message-card">
                    <div className="message-meta">
                      <span>{msg.role === 'assistant' ? 'Assistant' : msg.role === 'system' ? 'System' : 'You'}</span>
                      {msg.isRaw && <span className="tag">Raw idea</span>}
                      {msg.isFinalized && <span className="tag success">Final prompt</span>}
                    </div>
                    <div className="markdown-body message-content">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                    {msg.role === 'assistant' && (
                      <button className="copy-link" onClick={() => handleCopy(msg.content)}>
                        <Clipboard size={14} /> Copy output
                      </button>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className="workflow-panel">
            <div className="panel-card">
              <div className="panel-header">
                <h2>Prompt workflow</h2>
                <span className="panel-tag">Step 1</span>
              </div>
              <p>Choose a template, refine the prompt tone and style, then generate a structured prompt for the AI.</p>
              <div className="quality-summary">
                <div>
                  <p className="small-label">Your prompt should cover:</p>
                  <ul>
                    <li>Who the AI should be</li>
                    <li>What the task is</li>
                    <li>What to output</li>
                    <li>Any special style</li>
                  </ul>
                </div>
                <div className="score-badge">
                  <span>Ready</span>
                </div>
              </div>
            </div>

            {enhancedDraft && (
              <div className="panel-card">
                <div className="panel-header">
                  <h2>Quality check</h2>
                  <span className="panel-tag">Step 2</span>
                </div>
                <p>Review the optimized prompt and see if it includes the essential prompt building blocks.</p>
                <div className="quality-grid">
                  {getPromptQuality(enhancedDraft).map((item) => (
                    <div key={item.label} className={`quality-item ${item.passed ? 'passed' : 'missing'}`}>
                      <span>{item.label}</span>
                      <span>{item.passed ? '✓' : '✕'}</span>
                    </div>
                  ))}
                </div>
                <button className="btn btn-secondary" onClick={() => handleCopy(enhancedDraft)}>
                  <Clipboard size={16} /> Copy optimized prompt
                </button>
              </div>
            )}

            <div className="panel-card">
              <div className="panel-header">
                <h2>Prompt options</h2>
                <span className="panel-tag">Step 3</span>
              </div>
              <div className="control-group">
                <label htmlFor="tone-select">Tone</label>
                <select id="tone-select" className="select" value={tone} onChange={(e) => setTone(e.target.value)}>
                  <option>Balanced</option>
                  <option>Creative</option>
                  <option>Professional</option>
                  <option>Concise</option>
                </select>
              </div>
              <div className="control-group">
                <label htmlFor="output-style">Output style</label>
                <select id="output-style" className="select" value={outputStyle} onChange={(e) => setOutputStyle(e.target.value)}>
                  <option>Detailed</option>
                  <option>Bullet list</option>
                  <option>Summary</option>
                  <option>Step-by-step</option>
                </select>
              </div>
            </div>

            <div className="panel-card prompt-input-card">
              <form onSubmit={handleEnhance} className="prompt-form">
                <textarea
                  className="textarea"
                  placeholder={enhancedDraft ? 'Edit the draft above...' : "Type a raw idea (e.g., 'write a blog about React hooks')..."}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={!!enhancedDraft || isEnhancing || isGenerating}
                />
                <button type="submit" className="btn btn-primary" disabled={!input.trim() || !!enhancedDraft || isEnhancing || isGenerating}>
                  <Send size={18} /> Enhance prompt
                </button>
              </form>
              {isEnhancing && (
                <div className="status-row">
                  <Loader2 className="spin" size={18} /> Enhancing prompt...
                </div>
              )}
              <p className="hint-text">The optimized prompt appears above for review before final generation.</p>
            </div>

            <div className="panel-footer">
              <button className="btn btn-secondary" onClick={handleResetFlow}>
                <RefreshCcw size={16} /> Reset flow
              </button>
              <button className="btn btn-secondary" onClick={() => downloadMarkdown(activeSession)}>
                <Clipboard size={16} /> Export session
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
