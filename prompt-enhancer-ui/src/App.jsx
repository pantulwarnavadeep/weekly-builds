import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Send,
  Bot,
  User,
  Sparkles,
  Loader2,
  Plus,
  Clipboard,
  RefreshCcw,
  BookOpen,
  ListChecks,
  AlertCircle
} from 'lucide-react';
import { optimizePrompt, generateResponse } from './api/gemini';
import { promptTemplates } from './promptTemplates';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastContainer, useToast } from './components/Toast';
import { STORAGE_KEY, TONE_OPTIONS, OUTPUT_STYLE_OPTIONS, QUALITY_CRITERIA } from './constants/index';
import {
  getPromptQuality,
  copyToClipboard,
  downloadMarkdown,
  loadSessionsWithErrorHandling,
  saveSessionsWithErrorHandling
} from './utils/helpers';
import { getErrorMessage, logError } from './utils/errorHandler';
import { validatePrompt } from './utils/validation';
import './index.css';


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

function App() {
  const [sessions, setSessions] = useState(() => loadSessionsWithErrorHandling(defaultSession, STORAGE_KEY));
  const [activeSessionId, setActiveSessionId] = useState(sessions[0]?.id || defaultSession.id);
  const [input, setInput] = useState('');
  const [enhancedDraft, setEnhancedDraft] = useState('');
  const [tone, setTone] = useState('Balanced');
  const [outputStyle, setOutputStyle] = useState('Detailed');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);

  const messagesEndRef = useRef(null);
  const { toasts, addToast, removeToast } = useToast();
  const activeSession = sessions.find((session) => session.id === activeSessionId) || sessions[0] || defaultSession;

  useEffect(() => {
    if (!sessions.some((session) => session.id === activeSessionId) && sessions.length > 0) {
      setActiveSessionId(sessions[0].id);
    }
  }, [sessions, activeSessionId]);

  useEffect(() => {
    const saved = saveSessionsWithErrorHandling(sessions, STORAGE_KEY);
    if (!saved) {
      addToast('Failed to save sessions', 'error', 5000);
    }
  }, [sessions, addToast]);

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

    const promptValidation = validatePrompt(input);
    if (!promptValidation.valid) {
      setError(promptValidation.error);
      addToast(promptValidation.error, 'error');
      return;
    }

    const rawInput = promptValidation.value;
    setInput('');
    setSelectedTemplate(null);
    setError(null);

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
      addToast('Prompt enhanced successfully!', 'success');
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      logError('handleEnhance', err);
      setError(errorMsg);
      addMessage({
        id: Date.now(),
        role: 'system',
        content: `Error: ${errorMsg}`
      });
      addToast(errorMsg, 'error', 5000);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleGenerate = async () => {
    if (!enhancedDraft.trim()) return;

    const finalPrompt = enhancedDraft.trim();
    setEnhancedDraft('');
    setError(null);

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
      addToast('Response generated successfully!', 'success');
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      logError('handleGenerate', err);
      setError(errorMsg);
      addMessage({
        id: Date.now(),
        role: 'system',
        content: `Error: ${errorMsg}`
      });
      addToast(errorMsg, 'error', 5000);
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
    setError(null);
  };

  const handleSelectSession = (sessionId) => {
    setActiveSessionId(sessionId);
    setEnhancedDraft('');
    setSelectedTemplate(null);
    setError(null);
  };

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
    setInput(template.example);
  };

  const handleCopy = async (text) => {
    const success = await copyToClipboard(text);
    if (success) {
      addToast('Copied to clipboard!', 'success');
    } else {
      addToast('Failed to copy to clipboard', 'error');
    }
  };

  const handleResetFlow = () => {
    setEnhancedDraft('');
    setInput('');
    setSelectedTemplate(null);
    setError(null);
  };

  return (
    <ErrorBoundary>
      <div className="app-container">
        <ToastContainer toasts={toasts} removeToast={removeToast} />
        
        <aside className="sidebar" role="navigation" aria-label="Sidebar">
          <div className="sidebar-top">
            <div className="sidebar-header">
              <div>
                <p className="sidebar-label">Sessions</p>
                <h2>Prompt history</h2>
              </div>
              <button
                className="btn btn-secondary sidebar-button"
                onClick={handleNewSession}
                title="Create a new session"
                aria-label="Create new session"
              >
                <Plus size={16} /> New session
              </button>
            </div>

            <div className="session-list" role="list">
              {sessions.map((session) => (
                <button
                  key={session.id}
                  role="listitem"
                  className={`session-card ${session.id === activeSessionId ? 'active' : ''}`}
                  onClick={() => handleSelectSession(session.id)}
                  aria-current={session.id === activeSessionId ? 'page' : undefined}
                  title={`Session created on ${new Date(session.createdAt).toLocaleString()}`}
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
              <ListChecks size={18} aria-hidden="true" />
            </div>
            <div className="template-grid" role="list">
              {promptTemplates.map((template) => (
                <button
                  key={template.id}
                  role="listitem"
                  className="template-card"
                  onClick={() => handleSelectTemplate(template)}
                  title={template.description}
                >
                  <div className="template-header">
                    <BookOpen size={16} aria-hidden="true" />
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
            <div className="header-badge" aria-label="Premium feature">
              <Sparkles size={18} aria-hidden="true" /> Prompt engineering made easier
            </div>
          </header>

          {error && (
            <div className="error-banner" role="alert" aria-live="polite">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
              <button
                className="error-close"
                onClick={() => setError(null)}
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          )}

          <section className="chat-grid">
            <div className="chat-panel">
              <div className="chat-feed" role="log" aria-live="polite" aria-label="Chat messages">
                {activeSession.messages.map((msg) => (
                  <div key={msg.id} className={`chat-message ${msg.role}`}>
                    <div
                      className="avatar"
                      title={msg.role === 'user' ? 'Your message' : msg.role === 'assistant' ? 'Assistant response' : 'System message'}
                    >
                      {msg.role === 'user' ? (
                        <User size={18} aria-hidden="true" />
                      ) : msg.role === 'assistant' ? (
                        <Bot size={18} aria-hidden="true" />
                      ) : (
                        <span aria-hidden="true">!</span>
                      )}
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
                        <button
                          className="copy-link"
                          onClick={() => handleCopy(msg.content)}
                          aria-label="Copy response to clipboard"
                        >
                          <Clipboard size={14} aria-hidden="true" /> Copy output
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
                    {getPromptQuality(enhancedDraft, QUALITY_CRITERIA).map((item) => (
                      <div key={item.label} className={`quality-item ${item.passed ? 'passed' : 'missing'}`}>
                        <span>{item.label}</span>
                        <span aria-hidden="true">{item.passed ? '✓' : '✕'}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    className="btn btn-secondary"
                    onClick={() => handleCopy(enhancedDraft)}
                    aria-label="Copy optimized prompt to clipboard"
                  >
                    <Clipboard size={16} aria-hidden="true" /> Copy optimized prompt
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
                  <select
                    id="tone-select"
                    className="select"
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                  >
                    {TONE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="control-group">
                  <label htmlFor="output-style">Output style</label>
                  <select
                    id="output-style"
                    className="select"
                    value={outputStyle}
                    onChange={(e) => setOutputStyle(e.target.value)}
                  >
                    {OUTPUT_STYLE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="panel-card prompt-input-card">
                <form onSubmit={handleEnhance} className="prompt-form">
                  <textarea
                    className="textarea"
                    placeholder={
                      enhancedDraft
                        ? 'Edit the draft above...'
                        : "Type a raw idea (e.g., 'write a blog about React hooks')..."
                    }
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={!!enhancedDraft || isEnhancing || isGenerating}
                    aria-label="Prompt input"
                    maxLength={5000}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={!input.trim() || !!enhancedDraft || isEnhancing || isGenerating}
                    aria-busy={isEnhancing}
                  >
                    <Send size={18} aria-hidden="true" /> Enhance prompt
                  </button>
                </form>
                {isEnhancing && (
                  <div className="status-row" aria-live="polite">
                    <Loader2 className="spin" size={18} aria-hidden="true" /> Enhancing prompt...
                  </div>
                )}
                <p className="hint-text">The optimized prompt appears above for review before final generation.</p>
              </div>

              {enhancedDraft && (
                <div className="panel-card">
                  <div className="panel-header">
                    <h2>Final step</h2>
                    <span className="panel-tag">Step 4</span>
                  </div>
                  <p>Generate the final response using the enhanced prompt.</p>
                  <button
                    className="btn btn-primary"
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    aria-busy={isGenerating}
                    style={{ width: '100%' }}
                  >
                    <Send size={18} aria-hidden="true" /> Generate response
                  </button>
                  {isGenerating && (
                    <div className="status-row" aria-live="polite">
                      <Loader2 className="spin" size={18} aria-hidden="true" /> Generating response...
                    </div>
                  )}
                </div>
              )}

              <div className="panel-footer">
                <button
                  className="btn btn-secondary"
                  onClick={handleResetFlow}
                  aria-label="Reset workflow"
                >
                  <RefreshCcw size={16} aria-hidden="true" /> Reset flow
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => downloadMarkdown(activeSession)}
                  aria-label="Export current session as markdown"
                >
                  <Clipboard size={16} aria-hidden="true" /> Export session
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
    </ErrorBoundary>
  );
}

export default App;
