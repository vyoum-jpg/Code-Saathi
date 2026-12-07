'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import { useYaarStore } from '@/lib/yaar/store';
import type { ChatMessage, YaarMode, CodeContext } from '@/lib/yaar/types';
import { YAAR_MODE_LABELS } from '@/lib/yaar/types';
import { marked } from 'marked';

interface YaarChatProps {
  className?: string;
}

export function YaarChat({ className }: YaarChatProps) {
  const pathname = usePathname();
  const {
    messages,
    isLoading,
    currentMode,
    codeContext,
    setMode,
    setCodeContext,
    addMessage,
    updateMessage,
    clearMessages,
    hinglishLevel,
    voiceEnabled,
  } = useYaarStore();

  const [input, setInput] = useState('');
  const [showModeSelector, setShowModeSelector] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const hasMountedChatRef = useRef(false);
  const isNearBottomRef = useRef(true);

  // Preserve the reader's scroll position. Only follow new messages when the
  // user was already near the bottom; never force the page itself to scroll.
  const handleMessagesScroll = useCallback(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    isNearBottomRef.current =
      container.scrollHeight - container.scrollTop - container.clientHeight < 100;
  }, []);

  useEffect(() => {
    if (!hasMountedChatRef.current) {
      hasMountedChatRef.current = true;
      return;
    }

    const container = messagesContainerRef.current;
    if (container && isNearBottomRef.current) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  // Initialize speech recognition
  useEffect(() => {
    if (!voiceEnabled || typeof window === 'undefined') return;

    // @ts-expect-error - SpeechRecognition is not in standard lib
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.lang = 'hi-IN';
    recognitionRef.current.interimResults = true;
    recognitionRef.current.continuous = false;

    recognitionRef.current.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((r: any) => r[0].transcript)
        .join('');
      setInput(transcript);
    };

    recognitionRef.current.onerror = (event: any) => {
      console.warn('Speech recognition error:', event.error);
    };

    return () => {
      recognitionRef.current?.abort();
    };
  }, [voiceEnabled]);

  const startVoiceInput = () => {
    recognitionRef.current?.start();
  };

  const stopVoiceInput = () => {
    recognitionRef.current?.stop();
  };

  const sendMessage = async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text && !codeContext) return;

    // Add user message
    addMessage({
      role: 'user',
      content: text,
      mode: currentMode,
      codeContext: codeContext || undefined,
    });

    // Clear input
    setInput('');

    // Set loading
    const { setLoading } = useYaarStore.getState();
    setLoading(true);

    let assistantId: string | null = null;
    try {
      // Add assistant placeholder
      assistantId = addMessage({
        role: 'assistant',
        content: '',
        mode: currentMode,
        isStreaming: true,
      });

      // Call API
      const response = await fetch('/api/yaar/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          mode: currentMode,
          history: messages,
          codeContext: {
            ...(codeContext ?? { code: '', language: 'text' }),
            route: pathname || '/',
            pageType: codeContext?.pageType || 'other',
            pageTitle: codeContext?.pageTitle || (
              pathname === '/' ? 'Home' :
              pathname.startsWith('/dashboard') ? 'Dashboard' :
              pathname.startsWith('/arena') ? 'Arena' :
              pathname.startsWith('/learn') ? 'Learn' :
              pathname.startsWith('/playground') ? 'Code Playground' :
              pathname.replace(/^\//, '').split('/').filter(Boolean).join(' / ') || 'Home'
            ),
          },
          hinglishLevel,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `API error: ${response.status}`);
      }

      const data = await response.json();

      // Update the placeholder with the completed response.
      updateMessage(assistantId, data.content, true);
    } catch (error) {
      console.error('Yaar chat error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const fallbackMessage = `Sorry, I couldn't get a response: ${errorMessage}. Please check your connection and try again.`;
      if (assistantId) {
        updateMessage(assistantId, fallbackMessage, true);
      } else {
        addMessage({ role: 'assistant', content: fallbackMessage, mode: currentMode });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleModeChange = (mode: YaarMode) => {
    setMode(mode);
    setShowModeSelector(false);

    // Add context message for mode change
    if (mode !== 'chat' && codeContext) {
      const modeLabel = YAAR_MODE_LABELS[mode].label;
      addMessage({
        role: 'user',
        content: `[Switched to ${modeLabel} mode]`,
        mode,
        codeContext,
      });
    }
  };

  const handleQuickAction = (action: string) => {
    const quickPrompts: Record<string, string> = {
      explain: 'Explain this code',
      debug: 'Debug this error',
      hint: 'Give me a hint',
      review: 'Review my code',
      complexity: 'Explain the time and space complexity of my solution',
      concept: 'Explain recursion with an example',
      loop: 'How do loops work in Python?',
      function: 'What is a function in programming?',
    };
    sendMessage(quickPrompts[action] || action);
  };

  // Render model-generated Markdown while escaping raw HTML. The model response
  // is untrusted input, so raw tags must never be injected into the page.
  const renderContent = (content: string) => {
    const renderer = new marked.Renderer();
    renderer.html = (html: string) =>
      html.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const html = marked.parse(content, { async: false, renderer });
    return <div dangerouslySetInnerHTML={{ __html: html as string }} />;
  };

  return (
    <div className={cn('relative flex flex-col h-full min-h-0 bg-[#070b14] text-slate-100 border-l border-slate-800', className)} style={{ backgroundColor: '#070b14', isolation: 'isolate' }}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-[#0b1220] flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-orange-500 flex items-center justify-center flex-shrink-0">
            <span className="text-lg">🤝</span>
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-foreground truncate">Yaar</h3>
            <p className="text-xs text-muted-foreground truncate">
              {YAAR_MODE_LABELS[currentMode].label} mode • {YAAR_MODE_LABELS[currentMode].description}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => setShowModeSelector(!showModeSelector)}
            className="p-2 rounded-lg hover:bg-muted transition-colors focus-visible-ring flex-shrink-0"
            aria-label="Change mode"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 3a6 6 0 113.53 11.46M15 17a4 4 0 00-3.53-5.46M7 17a10 10 0 007.07 1.46" />
            </svg>
          </button>
          <button
            onClick={() => clearMessages()}
            className="p-2 rounded-lg hover:bg-muted transition-colors focus-visible-ring flex-shrink-0"
            aria-label="Clear chat"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Mode Selector Dropdown */}
      {showModeSelector && (
        <div className="absolute top-full right-0 z-50 mt-2 animate-slide-down bg-[#111827] text-slate-100 rounded-xl shadow-2xl border border-slate-700 p-2 min-w-[180px] max-w-[240px]">
          {(Object.keys(YAAR_MODE_LABELS) as YaarMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => handleModeChange(mode)}
              className={cn(
                'w-full px-3 py-2 rounded-lg text-left transition-colors flex items-center gap-3',
                currentMode === mode ? 'bg-primary/10 text-primary' : 'hover:bg-muted'
              )}
            >
              <span className="text-lg flex-shrink-0">{YAAR_MODE_LABELS[mode].icon}</span>
              <div className="min-w-0">
                <p className="font-medium truncate">{YAAR_MODE_LABELS[mode].label}</p>
                <p className="text-xs text-muted-foreground truncate">{YAAR_MODE_LABELS[mode].description}</p>
              </div>
              {currentMode === mode && <span className="ml-auto text-primary flex-shrink-0">✓</span>}
            </button>
          ))}
        </div>
      )}

      {/* Context Indicator */}
      {codeContext && (
        <div className="px-4 py-2 bg-primary/5 border-b border-primary/20 flex items-center gap-2 text-xs flex-shrink-0 flex-wrap">
          <span className="px-2 py-0.5 bg-primary/20 text-primary rounded flex-shrink-0">Context Active</span>
          <span className="text-muted-foreground truncate">
            {codeContext.language} • {codeContext.selectedText ? 'Selection' : 'Full file'}
          </span>
          <button
            onClick={() => setCodeContext(null)}
            className="ml-auto text-muted-foreground hover:text-foreground flex-shrink-0"
            aria-label="Clear context"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        onScroll={handleMessagesScroll}
        className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 bg-[#070b14]"
      >
        {messages.length === 0 && (
          <div className="text-center py-8 text-muted-foreground flex-1 flex flex-col items-center justify-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-2xl">🤝</span>
            </div>
            <p className="font-medium">Hi! I'm Code Yaar. What can I help you with?</p>
            <p className="text-sm mt-1">Write code, select it, pick a mode — or just ask me anything about programming.</p>
          </div>
        )}

        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            renderContent={renderContent}
          />
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-muted-foreground animate-pulse-soft">
            <div className="typing-dots flex gap-1">
              <span style={{ '--i': 0 } as React.CSSProperties} />
              <span style={{ '--i': 1 } as React.CSSProperties} />
              <span style={{ '--i': 2 } as React.CSSProperties} />
            </div>
            <span className="text-sm">Yaar soch raha hai...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      <div className="px-4 py-3 border-t border-slate-800 bg-[#0b1220] flex-shrink-0">
        <div className="flex flex-wrap gap-2 mb-3">
          {[
            { id: 'explain', label: '💡 Explain', desc: 'Selected code' },
            { id: 'debug', label: '🐛 Debug', desc: 'Fix error' },
            { id: 'hint', label: '🔍 Hint', desc: 'Don\'t give answer' },
            { id: 'review', label: '✨ Review', desc: 'Improve code' },
            { id: 'complexity', label: '⚡ Complexity', desc: 'Time & space' },
          ].map((action) => (
            <button
              key={action.id}
              onClick={() => handleQuickAction(action.id)}
              className="px-3 py-2 text-xs rounded-lg bg-muted hover:bg-muted/80 transition-colors focus-visible-ring text-left border flex-shrink-0"
              disabled={isLoading}
            >
              <div className="font-medium">{action.label}</div>
              <div className="text-muted-foreground">{action.desc}</div>
            </button>
          ))}
        </div>

        {/* Input Area */}
        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your doubt... (Hinglish welcome!)"
            className={cn(
              'flex-1 min-h-[44px] max-h-32 px-4 py-2.5',
              'bg-background border rounded-xl',
              'focus-visible-ring resize-none',
              'placeholder:text-muted-foreground/60',
              isLoading && 'opacity-50'
            )}
            disabled={isLoading}
            rows={1}
            aria-label="Chat input"
            style={{ minWidth: 0 }}
          />
          <div className="flex items-center gap-1 flex-shrink-0">
            {voiceEnabled && (
              <button
                onMouseDown={startVoiceInput}
                onMouseUp={stopVoiceInput}
                onMouseLeave={stopVoiceInput}
                onTouchStart={startVoiceInput}
                onTouchEnd={stopVoiceInput}
                className="p-2 rounded-lg hover:bg-muted transition-colors focus-visible-ring flex-shrink-0"
                aria-label="Voice input"
                title="Hold to speak"
              >
                <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5.1c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.6z" />
                </svg>
              </button>
            )}
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() && !codeContext || isLoading}
              className={cn(
                'p-2.5 rounded-xl transition-colors focus-visible-ring flex-shrink-0',
                'bg-primary text-primary-foreground hover:bg-primary/90',
                'disabled:opacity-50 disabled:cursor-not-allowed'
              )}
              aria-label="Send message"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Message Bubble Component
function MessageBubble({ message, renderContent }: { message: any; renderContent: (content: string) => React.ReactNode }) {
  const isUser = message.role === 'user';
  const time = new Date(message.timestamp).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <div className={cn('animate-message-in flex gap-3', isUser && 'flex-row-reverse')}>
      <div className={cn('w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0', isUser ? 'bg-primary/10' : 'bg-primary/10')}>
        {isUser ? (
          <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
          </svg>
        ) : (
          <span className="text-lg">🤝</span>
        )}
      </div>
      <div className={cn('flex-1 min-w-0', isUser ? 'text-right' : '')}>
        <div className={cn(
          'inline-block max-w-[85%] px-4 py-2 rounded-2xl',
          isUser
            ? 'bg-primary text-primary-foreground rounded-br-md'
            : 'bg-[#172235] text-slate-100 rounded-bl-md'
        )}>
          {message.isStreaming ? (
            <div className="flex items-center gap-2 text-sm">
              <div className="typing-dots flex gap-1">
                <span style={{ '--i': 0 } as React.CSSProperties} />
                <span style={{ '--i': 1 } as React.CSSProperties} />
                <span style={{ '--i': 2 } as React.CSSProperties} />
              </div>
              <span>Typing...</span>
            </div>
          ) : (
            renderContent(message.content)
          )}
        </div>
        <div className={cn('flex items-center gap-2 mt-1 text-xs text-muted-foreground', isUser ? 'justify-end' : '')}>
          <span>{time}</span>
          {message.mode && (
            <span className="px-1.5 py-0.5 bg-muted rounded text-[10px] uppercase">
              {message.mode}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// Compact version for floating widget
function YaarChatCompact() {
  const { messages, currentMode, sidebarOpen, setSidebarOpen } = useYaarStore();
  const toggleChat = () => setSidebarOpen(!sidebarOpen);

  if (!sidebarOpen) {
    return (
      <button
        onClick={toggleChat}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#ed820e] hover:bg-[#de6a08] opacity-100 shadow-lg ring-1 ring-white/20 flex items-center justify-center focus-visible-ring animate-bounce-subtle hover:scale-105 transition-transform"
        aria-label="Open Yaar chat"
      >
        <span className="text-2xl">🤝</span>
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
          {messages.filter(m => m.role === 'assistant').length > 0 ? '!' : ''}
        </span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-[400px] h-[min(560px,calc(100dvh-2rem))] bg-[#070b14] text-slate-100 border border-slate-700 shadow-2xl rounded-2xl flex flex-col overflow-hidden animate-slide-up" style={{ backgroundColor: "#070b14", isolation: "isolate" }}>
      <div className="flex items-center justify-between p-3 border-b bg-gradient-to-r from-primary/10 to-orange-500/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-orange-500 flex items-center justify-center">
            <span className="text-lg">🤝</span>
          </div>
          <div>
            <p className="font-semibold">Yaar</p>
            <p className="text-xs text-muted-foreground">{YAAR_MODE_LABELS[currentMode].label} mode</p>
          </div>
        </div>
        <button
          onClick={toggleChat}
          className="p-2 rounded-lg hover:bg-muted transition-colors"
          aria-label="Close chat"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <YaarChat />
    </div>
  );
}

// Export compact as default floating widget
export { YaarChatCompact as YaarFloatingWidget };